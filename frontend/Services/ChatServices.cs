using System.Net.Http.Json;
using System.Runtime.CompilerServices;

namespace ChatUI.Services;

public class ChatMessage
{
    public string Role { get; set; } = "user";
    public string Text { get; set; } = "";
}

public class ChatService(HttpClient http)
{
    public async IAsyncEnumerable<string> StreamAsync(
        IEnumerable<ChatMessage> history, [EnumeratorCancellation] CancellationToken ct = default)
    {
        using var request = new HttpRequestMessage(HttpMethod.Post, "chat")
        {
            Content = JsonContent.Create(new { messages = history })
        };
        using var response = await http.SendAsync(request, HttpCompletionOption.ResponseHeadersRead, ct);
        response.EnsureSuccessStatusCode();

        using var reader = new StreamReader(await response.Content.ReadAsStreamAsync(ct));
        var buffer = new char[256];
        int read;
        while ((read = await reader.ReadAsync(buffer, ct)) > 0)
            yield return new string(buffer, 0, read);
    }
}