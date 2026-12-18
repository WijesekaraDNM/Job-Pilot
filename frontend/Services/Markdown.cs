using System.Net;
using System.Text.RegularExpressions;

namespace ChatUI.Services;

// Tiny formatter: code blocks, inline code and bold. All text is HTML-encoded first.
public static class Markdown
{
    public static string ToHtml(string text)
    {
        var parts = text.Split("```");
        for (var i = 0; i < parts.Length; i++)
        {
            if (i % 2 == 1) // inside a code block
            {
                var newline = parts[i].IndexOf('\n');
                var code = newline >= 0 ? parts[i][(newline + 1)..] : parts[i];
                parts[i] = $"<pre><code>{WebUtility.HtmlEncode(code.TrimEnd())}</code></pre>";
            }
            else
            {
                var html = WebUtility.HtmlEncode(parts[i].Trim('\n'));
                html = Regex.Replace(html, @"`([^`\n]+)`", "<code>$1</code>");
                html = Regex.Replace(html, @"\*\*([^*\n]+)\*\*", "<strong>$1</strong>");
                parts[i] = $"<span>{html}</span>";
            }
        }
        return string.Concat(parts);
    }
}