using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.Extensions.Options;

namespace GG.Accommodation.API.Services;

// Pre-fetches the OIDC discovery document + JWKS at startup so the first
// authenticated request after an app-pool start doesn't pay the ~30s
// cold fetch cost (measured: ~32.6s TTFB on fresh pool, <1s warm).
//
// The JwtBearer handler's ConfigurationManager caches the metadata in
// memory (default ~12h), but the cache starts empty on every process.
// This service warms it during startup — the app doesn't serve traffic
// until StartAsync completes, so no request ever sees the cold fetch.
public class OidcWarmupService : IHostedService
{
    private readonly IOptionsMonitor<JwtBearerOptions> _options;
    private readonly ILogger<OidcWarmupService> _logger;

    public OidcWarmupService(
        IOptionsMonitor<JwtBearerOptions> options,
        ILogger<OidcWarmupService> logger
    )
    {
        _options = options;
        _logger = logger;
    }

    public async Task StartAsync(CancellationToken cancellationToken)
    {
        var opts = _options.Get(JwtBearerDefaults.AuthenticationScheme);
        if (opts.ConfigurationManager is null)
            return;

        try
        {
            _logger.LogInformation("Warming OIDC metadata at startup...");
            await opts.ConfigurationManager.GetConfigurationAsync(cancellationToken);
            _logger.LogInformation("OIDC metadata warmed at startup.");
        }
        catch (Exception ex)
        {
            // Don't crash startup — if OIDC is unreachable at boot (network
            // hiccup, Supabase down), the first authenticated request will
            // retry lazily and possibly fail. Falling through preserves the
            // current behaviour rather than making things worse.
            _logger.LogWarning(
                ex,
                "OIDC warmup failed; will retry lazily on first authenticated request."
            );
        }
    }

    public Task StopAsync(CancellationToken cancellationToken) => Task.CompletedTask;
}
