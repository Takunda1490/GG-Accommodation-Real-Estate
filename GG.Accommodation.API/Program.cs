using System.IdentityModel.Tokens.Jwt;
using System.Linq;
using System.Security.Claims;
using System.Text.Json;
// --- Program.cs ---
// ASP.NET Core application entry point.
// Configures DI container, authentication/authorization, middleware pipeline, and data seeding.
using DotNetEnv;
using FluentValidation;
using GG.Accommodation.Application.DTOs;
using GG.Accommodation.Application.Interfaces;
using GG.Accommodation.Application.Mapping;
using GG.Accommodation.Application.Services;
using GG.Accommodation.Application.Validators;
using GG.Accommodation.Domain.Enums;
using GG.Accommodation.Domain.Interfaces;
using GG.Accommodation.Infrastructure.Data;
using GG.Accommodation.Infrastructure.Repositories;
using GG.Accommodation.Infrastructure.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Resend;

Env.Load(); // Loads .env from project root
var builder = WebApplication.CreateBuilder(args);

// ============================================================
// Add services to the container.
// ============================================================

// Register EF Core DbContext with PostgreSQL (Npgsql).
// AddDbContextPool reuses DbContext instances from a pool instead of
// newing one per request — saves the change-tracker / model-builder
// setup cost on every request. ~30% faster under load at the cost of
// a small warm-up at startup.
builder.Services.AddDbContextPool<AppDbContext>(options =>
    options.UseNpgsql(
        builder.Configuration.GetConnectionString("DefaultConnection"),
        npgsql => npgsql.EnableRetryOnFailure(3)
    )
);

// Register repositories (Dependency Injection)
builder.Services.AddScoped<IPropertyRepository, PropertyRepository>();
builder.Services.AddScoped<ILeaseRepository, LeaseRepository>();
builder.Services.AddScoped<INotificationRepository, NotificationRepository>();
builder.Services.AddScoped<IUnitOfWork, UnitOfWork>();

// Register application services
builder.Services.AddScoped<IPropertyService, PropertyService>();
builder.Services.AddScoped<ILeaseService, LeaseService>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<
    GG.Accommodation.Application.Interfaces.INotificationService,
    NotificationService
>();
builder.Services.AddScoped<GG.Accommodation.Application.Interfaces.IEmailService, EmailService>();

// Register AutoMapper
builder.Services.AddAutoMapper(typeof(MappingProfile).Assembly);

// Register FluentValidation validators for DTOs
builder.Services.AddScoped<IValidator<CreateRentalPropertyDto>, CreateRentalPropertyDtoValidator>();
builder.Services.AddScoped<IValidator<CreateSalesPropertyDto>, CreateSalesPropertyDtoValidator>();
builder.Services.AddScoped<IValidator<CreateLeaseDto>, CreateLeaseDtoValidator>();

// Register ImageKit service for image upload/delete
builder.Services.AddScoped<IImageService, ImageKitService>();

// Register Payment repository and service
builder.Services.AddScoped<IPaymentRepository, PaymentRepository>();
builder.Services.AddScoped<IPaymentService, PaymentService>();

// Register Listing Access (paywall) repository and service
builder.Services.AddScoped<IListingAccessRepository, ListingAccessRepository>();
builder.Services.AddScoped<IListingAccessService, ListingAccessService>();

// Register audit log repository/service + current-user accessor
builder.Services.AddScoped<IAuditRepository, AuditRepository>();
builder.Services.AddScoped<IAuditService, AuditService>();
builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<GG.Accommodation.Application.Interfaces.ICurrentUser, GG.Accommodation.API.Services.HttpContextCurrentUser>();

builder.Services.AddScoped<IAdminStatsService, AdminStatsService>();

// Register HttpClient for Paynow service
builder.Services.AddHttpClient<IPaynowService, PaynowService>();

// Resend Email Service registration (API key from configuration/User Secrets)
var resendApiKey = builder.Configuration["Resend:ApiKey"];
if (!string.IsNullOrEmpty(resendApiKey))
{
    builder.Services.AddResend(resendApiKey);
}

// ============================================================
// Authentication (JWT Bearer, Supabase Auth)
// ============================================================
builder
    .Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.Authority = builder.Configuration["SupabaseAuth:Issuer"];
        options.Audience = builder.Configuration["SupabaseAuth:Audience"];
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = builder.Configuration["SupabaseAuth:Issuer"],
            ValidateAudience = true,
            ValidAudience = builder.Configuration["SupabaseAuth:Audience"],
            ValidateLifetime = true,
            ClockSkew = TimeSpan.FromMinutes(5),
            RoleClaimType = "role",
        };

        options.Events = new JwtBearerEvents
        {
            OnTokenValidated = context =>
            {
                if (context.Principal?.Identity is ClaimsIdentity identity)
                {
                    string? role = null;

                    // Approach 1: Read app_metadata claim (JSON object containing app_role)
                    var appMetadataClaim = identity.FindFirst("app_metadata")?.Value;
                    if (!string.IsNullOrWhiteSpace(appMetadataClaim))
                    {
                        try
                        {
                            using var doc = JsonDocument.Parse(appMetadataClaim);
                            if (doc.RootElement.TryGetProperty("app_role", out var roleElement))
                            {
                                role = roleElement.GetString();
                            }
                        }
                        catch (JsonException)
                        {
                            // Ignore malformed app_metadata claim
                        }
                    }

                    // Approach 2: Fallback to direct "app_role" claim
                    role ??= identity.FindFirst("app_role")?.Value;

                    // Approach 3: Read raw JWT claims directly (bypasses ClaimsIdentity remapping)
                    role ??= (context.SecurityToken as JwtSecurityToken)
                        ?.Claims.FirstOrDefault(c =>
                            c.Type == "app_metadata" || c.Type == "app_role"
                        )
                        ?.Value;

                    if (!string.IsNullOrWhiteSpace(role))
                    {
                        if (!identity.HasClaim(identity.RoleClaimType, role))
                            identity.AddClaim(new Claim(identity.RoleClaimType, role));
                        if (!identity.HasClaim(ClaimTypes.Role, role))
                            identity.AddClaim(new Claim(ClaimTypes.Role, role));
                        if (!identity.HasClaim("app_role", role))
                            identity.AddClaim(new Claim("app_role", role));
                    }
                }

                return Task.CompletedTask;
            },
        };
    });

// ============================================================
// Authorization policies
// ============================================================
builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("AdminOnly", policy => policy.RequireRole(Role.Admin.ToString()));

    options.AddPolicy(
        "AgentOrAdmin",
        policy => policy.RequireRole(Role.Agent.ToString(), Role.Admin.ToString())
    );

    options.AddPolicy(
        "LandlordOrAgentOrAdmin",
        policy =>
            policy.RequireRole(
                Role.Landlord.ToString(),
                Role.Agent.ToString(),
                Role.Admin.ToString()
            )
    );

    options.AddPolicy(
        "LandlordOrAdmin",
        policy => policy.RequireRole(Role.Landlord.ToString(), Role.Admin.ToString())
    );

    options.AddPolicy(
        "TenantOrAdmin",
        policy => policy.RequireRole(Role.Tenant.ToString(), Role.Admin.ToString())
    );

    options.AddPolicy("AuthenticatedUser", policy => policy.RequireAuthenticatedUser());
});

// Warm up OIDC discovery + JWKS at startup — the JwtBearer handler's
// ConfigurationManager fetches these lazily on first authenticated
// request; on shared hosting with frequent app-pool recycles, that
// cold fetch (~30s from ZW to Supabase) lands on users. Pre-fetch it
// during startup so requests stay fast.
builder.Services.AddHostedService<GG.Accommodation.API.Services.OidcWarmupService>();
builder.Services.AddHostedService<GG.Accommodation.Infrastructure.Services.PaymentReminderBackgroundService>();

// The warmup can take ~30s (it's a network fetch to Supabase). The
// default HostOptions.StartupTimeout is 30s — raise it so a slow fetch
// doesn't fail the host start.
builder.Services.Configure<HostOptions>(opts =>
{
    opts.StartupTimeout = TimeSpan.FromSeconds(90);
});

// Controllers and OpenAPI (Swagger) documentation
builder
    .Services.AddControllers()
    .AddJsonOptions(options =>
        options.JsonSerializerOptions.Converters.Add(
            new System.Text.Json.Serialization.JsonStringEnumConverter()
        )
    );
builder.Services.AddOpenApi();

// CORS: allow local frontend dev servers to call the API
builder.Services.AddCors(options =>
{
    options.AddPolicy(
        "LocalDev",
        policy =>
            policy
                .WithOrigins(
                    "http://localhost:5173",
                    "https://localhost:5173",
                    "http://127.0.0.1:5173",
                    "https://127.0.0.1:5173",
                    "https://ggaccommodation.pages.dev"
                )
                .AllowAnyHeader()
                .AllowAnyMethod()
    );
});

// Response compression — Brotli/gzip for JSON + text responses over ~1KB.
// Big win for property listings (PropertyDto with Images + Address + Price
// is a few KB per row; over gzip that drops significantly). EnableForHttps
// is on because the production site uses HTTPS end-to-end.
builder.Services.AddResponseCompression(options =>
{
    options.EnableForHttps = true;
});

var app = builder.Build();

// Seed initial data (users, properties, leases) on startup — development only
if (app.Environment.IsDevelopment())
{
    using var scope = app.Services.CreateScope();
    var services = scope.ServiceProvider;
    try
    {
        await SeedData.Initialize(services);
    }
    catch (Exception ex)
    {
        var logger = services.GetRequiredService<ILogger<Program>>();
        logger.LogError(ex, "An error occurred seeding the database.");
    }
}

app.UseExceptionHandler(exceptionHandlerApp =>
{
    exceptionHandlerApp.Run(async context =>
    {
        context.Response.StatusCode = 500;
        context.Response.ContentType = "application/json";
        var error = context.Features.Get<IExceptionHandlerPathFeature>()?.Error;
        if (error is not null)
        {
            var logger = context.RequestServices.GetRequiredService<ILogger<Program>>();
            logger.LogError(error, "Unhandled exception");
        }
        await context.Response.WriteAsJsonAsync(new { error = "An unexpected error occurred." });
    });
});

app.MapGet("/error", () => Results.Problem("An error occurred", statusCode: 500));

app.UseCors("LocalDev");
app.UseResponseCompression();
app.UseAuthentication();
app.UseAuthorization();

// ============================================================
// Configure the HTTP request pipeline.
// ============================================================
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

app.MapControllers();

// Health check — verifies the database is reachable, not just that the
// process is alive. 200 when the DB responds to CanConnectAsync; 503
// otherwise. Logs the failure server-side (doesn't leak the exception
// message to the response body).
app.MapGet(
    "/api/health",
    async (AppDbContext db, ILogger<Program> logger) =>
    {
        try
        {
            if (await db.Database.CanConnectAsync())
                return Results.Ok(new { status = "Healthy" });
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Health check: DB unreachable");
        }
        return Results.Json(new { status = "Unhealthy" }, statusCode: 503);
    }
);

app.Run();
