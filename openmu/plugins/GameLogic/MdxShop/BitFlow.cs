// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic.MdxShop;

using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;

/// <summary>
/// Pix through BitFlow Pay: makes a charge and asks how it stands. The keys come from the environment
/// (`mu bitflow` writes them) and never leave the server. We ask instead of listening: nothing a stranger
/// posts to us can pay for an order.
/// </summary>
internal static class BitFlow
{
    private static readonly string Id = Read("MU_BITFLOW_ID");
    private static readonly string Secret = Read("MU_BITFLOW_SECRET");
    private static readonly string Document = Read("MU_BITFLOW_DOCUMENT");
    private static readonly string Address = Read("MU_BITFLOW_URL") is { Length: > 0 } url ? url.TrimEnd('/') : "https://api.bitflowpay.com";
    private static readonly string PlayUrl = Read("MU_PLAY_URL") is { Length: > 0 } play ? play : "https://play.mumdx.com";
    private static readonly HttpClient Http = new() { Timeout = TimeSpan.FromSeconds(15) };
    private static readonly SemaphoreSlim TokenGate = new(1);
    private static string? token;
    private static DateTime tokenUntilUtc;

    public static bool IsReady => Id.Length > 0 && Secret.Length > 0;

    /// <summary>The charge's id and its Pix "copy and paste" code.</summary>
    public static async ValueTask<(string Id, string Code)> ChargeAsync(int cents, string description)
    {
        var customer = new Dictionary<string, string> { ["name"] = "MU MDx", ["email"] = "nao-informado@email.com", ["phone"] = "11999999999" };
        if (Document.Length > 0)
        {
            customer["cpf"] = Document;
        }

        using var request = new HttpRequestMessage(HttpMethod.Post, $"{Address}/cashin/api")
        {
            Content = JsonContent.Create(new
            {
                amountCents = cents,
                description,
                customer,
                items = new[] { new { title = description, quantity = 1, unitPriceCents = cents, tangible = false } },
                urlCallBack = PlayUrl,
            }),
        };
        var answer = await SendAsync(request).ConfigureAwait(false);
        var id = Find(answer, "id", "cashInId");
        var code = Find(answer, "paymentCode", "pixCode", "copyPaste", "emv", "brCode", "payload", "code");
        return id is null || code is null ? throw new InvalidOperationException("BitFlow answered without an id or a code.") : (id, code);
    }

    /// <summary>paid, dead or pending.</summary>
    public static async ValueTask<string> StatusAsync(string id)
    {
        using var request = new HttpRequestMessage(HttpMethod.Get, $"{Address}/cashin/api/{Uri.EscapeDataString(id)}");
        var answer = await SendAsync(request).ConfigureAwait(false);
        return Find(answer, "status")?.ToUpperInvariant() switch
        {
            "PAID" or "COMPLETED" or "APPROVED" => "paid",
            "EXPIRED" or "CANCELLED" or "CANCELED" or "FAILED" => "dead",
            _ => "pending",
        };
    }

    private static string Read(string name) => Environment.GetEnvironmentVariable(name)?.Trim() ?? string.Empty;

    private static async ValueTask<JsonElement> SendAsync(HttpRequestMessage request)
    {
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", await TokenAsync().ConfigureAwait(false));
        request.Headers.Add("X-API-Key", Id);
        using var response = await Http.SendAsync(request).ConfigureAwait(false);
        if (response.StatusCode == System.Net.HttpStatusCode.Unauthorized)
        {
            token = null;
        }

        if (!response.IsSuccessStatusCode)
        {
            throw new HttpRequestException($"BitFlow refused ({(int)response.StatusCode}).");
        }

        return await response.Content.ReadFromJsonAsync<JsonElement>().ConfigureAwait(false);
    }

    private static async ValueTask<string> TokenAsync()
    {
        await TokenGate.WaitAsync().ConfigureAwait(false);
        try
        {
            if (token is { } known && DateTime.UtcNow < tokenUntilUtc)
            {
                return known;
            }

            using var response = await Http.PostAsJsonAsync($"{Address}/auth/oauth2/token", new { grant_type = "client_credentials", client_id = Id, client_secret = Secret }).ConfigureAwait(false);
            if (!response.IsSuccessStatusCode)
            {
                throw new HttpRequestException($"BitFlow refused the keys ({(int)response.StatusCode}).");
            }

            var answer = await response.Content.ReadFromJsonAsync<JsonElement>().ConfigureAwait(false);
            var seconds = answer.TryGetProperty("expires_in", out var expires) && expires.TryGetInt32(out var given) ? given : 3600;
            tokenUntilUtc = DateTime.UtcNow.AddSeconds(Math.Max(30, seconds - 60));
            return token = answer.GetProperty("access_token").GetString() ?? throw new InvalidOperationException("BitFlow gave no token.");
        }
        finally
        {
            TokenGate.Release();
        }
    }

    /// <summary>The first of the names that holds a value: at the top, then inside `data`, `cashIn` or `pix`.</summary>
    private static string? Find(JsonElement answer, params string[] names)
    {
        if (answer.ValueKind != JsonValueKind.Object)
        {
            return null;
        }

        foreach (var name in names)
        {
            if (answer.TryGetProperty(name, out var value) && value.ValueKind is JsonValueKind.String or JsonValueKind.Number && value.ToString() is { Length: > 0 } text)
            {
                return text;
            }
        }

        foreach (var inner in new[] { "data", "cashIn", "pix" })
        {
            if (answer.TryGetProperty(inner, out var part) && Find(part, names) is { } found)
            {
                return found;
            }
        }

        return null;
    }
}
