using System.Linq;
using System.Security.Cryptography;
using System.Text;
using GG.Accommodation.Domain.Interfaces;
using Microsoft.Extensions.Configuration;

namespace GG.Accommodation.Application.Services;

// --- Paynow Zimbabwe payment gateway implementation ---
// Integrates with Paynow's REST API for payment initiation and status checks.
// Test credentials are configured via Paynow__* configuration keys.
public class PaynowService : IPaynowService
{
    private readonly string _integrationId;
    private readonly string _integrationKey;
    private readonly string _baseUrl;
    private readonly bool _isSandbox;
    private readonly HttpClient _httpClient;

    public PaynowService(IConfiguration configuration, HttpClient httpClient)
    {
        _integrationId = configuration["Paynow__IntegrationId"] ?? string.Empty;
        _integrationKey = configuration["Paynow__IntegrationKey"] ?? string.Empty;
        _isSandbox = bool.Parse(configuration["Paynow__IsSandbox"] ?? "true");
        _baseUrl = _isSandbox
            ? "https://sandbox.paynow.co.zw/interface"
            : "https://www.paynow.co.zw/interface";
        _httpClient = httpClient;
    }

    public async Task<PaynowPaymentInitResponse> InitiatePaymentAsync(
        string reference,
        decimal amount,
        string email,
        string phone,
        string returnUrl,
        string resultUrl,
        string description = "Property listing access")
    {
        if (string.IsNullOrEmpty(_integrationId) || string.IsNullOrEmpty(_integrationKey))
        {
            return new PaynowPaymentInitResponse(
                PaynowReference: string.Empty,
                RedirectUrl: string.Empty,
                Success: false,
                Error: "Paynow is not configured. Set Paynow__IntegrationId and Paynow__IntegrationKey."
            );
        }

        var amountFormatted = amount.ToString("F2");
        var timestamp = DateTimeOffset.UtcNow.ToUnixTimeSeconds().ToString();

        // Build the parameter dictionary (Paynow expects these fields)
        var parameters = new Dictionary<string, string>
        {
            ["paynowid"] = _integrationId,
            ["reference"] = reference,
            ["amount"] = amountFormatted,
            ["returnurl"] = returnUrl,
            ["resulturl"] = resultUrl,
            ["extras"] = description,
        };

        // Generate signature: MD5(hash of concatenated values + integration key)
        var signature = ComputeSignature(parameters);
        parameters["signature"] = signature;

        var content = new FormUrlEncodedContent(parameters);

        try
        {
            var response = await _httpClient.PostAsync($"{_baseUrl}/initiate", content);
            var responseBody = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                return new PaynowPaymentInitResponse(
                    PaynowReference: string.Empty,
                    RedirectUrl: string.Empty,
                    Success: false,
                    Error: $"Paynow initiation failed (HTTP {(int)response.StatusCode}): {responseBody}"
                );
            }

            // Paynow responds with plain text: "success|<redirect_url>" or "failed|<error>"
            var parts = responseBody.Trim().Split('|', 2);
            if (parts.Length == 2 && parts[0].Equals("success", StringComparison.OrdinalIgnoreCase))
            {
                return new PaynowPaymentInitResponse(
                    PaynowReference: reference,
                    RedirectUrl: parts[1],
                    Success: true
                );
            }

            return new PaynowPaymentInitResponse(
                PaynowReference: string.Empty,
                RedirectUrl: string.Empty,
                Success: false,
                Error: responseBody
            );
        }
        catch (Exception ex)
        {
            return new PaynowPaymentInitResponse(
                PaynowReference: string.Empty,
                RedirectUrl: string.Empty,
                Success: false,
                Error: $"Paynow initiation error: {ex.Message}"
            );
        }
    }

    public async Task<PaynowPaymentStatusResponse> CheckPaymentStatusAsync(string paynowReference)
    {
        if (string.IsNullOrEmpty(_integrationId) || string.IsNullOrEmpty(_integrationKey))
        {
            return new PaynowPaymentStatusResponse(
                PaynowReference: paynowReference,
                Status: "unknown",
                IsPaid: false,
                Error: "Paynow is not configured."
            );
        }

        var parameters = new Dictionary<string, string>
        {
            ["paynowid"] = _integrationId,
            ["reference"] = paynowReference,
        };
        var signature = ComputeSignature(parameters);
        parameters["signature"] = signature;

        var query = string.Join("&", parameters.Select(kvp => $"{kvp.Key}={Uri.EscapeDataString(kvp.Value)}"));

        try
        {
            var response = await _httpClient.GetAsync($"{_baseUrl}/status?{query}");
            var responseBody = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                return new PaynowPaymentStatusResponse(
                    PaynowReference: paynowReference,
                    Status: "error",
                    IsPaid: false,
                    Error: $"Paynow status check failed (HTTP {(int)response.StatusCode}): {responseBody}"
                );
            }

            // Response: "success|paid" or "success|cancelled" etc.
            var parts = responseBody.Trim().Split('|', 2);
            if (parts.Length == 2 && parts[0].Equals("success", StringComparison.OrdinalIgnoreCase))
            {
                var status = parts[1].ToLowerInvariant();
                return new PaynowPaymentStatusResponse(
                    PaynowReference: paynowReference,
                    Status: status,
                    IsPaid: status == "paid"
                );
            }

            return new PaynowPaymentStatusResponse(
                PaynowReference: paynowReference,
                Status: "unknown",
                IsPaid: false,
                Error: responseBody
            );
        }
        catch (Exception ex)
        {
            return new PaynowPaymentStatusResponse(
                PaynowReference: paynowReference,
                Status: "error",
                IsPaid: false,
                Error: $"Paynow status check error: {ex.Message}"
            );
        }
    }

    public async Task<bool> ProcessResultNotificationAsync(Dictionary<string, string> parameters)
    {
        // Paynow sends server-to-server result notifications with parameters:
        // paynowreference, reference, amount, status, etc.
        // Verify the signature first
        if (!VerifySignature(parameters))
            return false;

        var paynowReference = parameters.GetValueOrDefault("paynowreference", string.Empty);
        var status = parameters.GetValueOrDefault("status", string.Empty).ToLowerInvariant();

        if (string.IsNullOrEmpty(paynowReference))
            return false;

        // Verify with Paynow directly
        var statusResponse = await CheckPaymentStatusAsync(paynowReference);
        return statusResponse.IsPaid;
    }

    // --- Signature computation ---

    private string ComputeSignature(Dictionary<string, string> parameters)
    {
        // Paynow signature: MD5 of (values concatenated in alphabetical key order + integration key)
        var sorted = parameters.OrderBy(kvp => kvp.Key, StringComparer.OrdinalIgnoreCase);
        var concatenated = string.Join("", sorted.Select(kvp => kvp.Value));
        var toHash = concatenated + _integrationKey;

        using var md5 = MD5.Create();
        var hashBytes = md5.ComputeHash(Encoding.UTF8.GetBytes(toHash));
        return BitConverter.ToString(hashBytes).Replace("-", "").ToLowerInvariant();
    }

    private bool VerifySignature(Dictionary<string, string> parameters)
    {
        var provided = parameters.GetValueOrDefault("signature", string.Empty);
        if (string.IsNullOrEmpty(provided))
            return false;

        // Remove signature from the dict before computing
        var copy = parameters.Where(kvp => kvp.Key != "signature")
            .ToDictionary(kvp => kvp.Key, kvp => kvp.Value);
        var expected = ComputeSignature(copy);

        return string.Equals(expected, provided, StringComparison.OrdinalIgnoreCase);
    }
}
