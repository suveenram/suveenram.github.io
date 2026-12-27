using System.Text.Json;

namespace SuveenRam.Portfolio.Api.Content;

/// <summary>Reads portfolio.json once at startup and hands out parts of it.</summary>
public sealed class PortfolioStore
{
    private readonly JsonElement _root;

    public PortfolioStore()
    {
        var path = Path.Combine(AppContext.BaseDirectory, "Content", "portfolio.json");
        using var document = JsonDocument.Parse(File.ReadAllBytes(path));
        _root = document.RootElement.Clone();
    }

    public JsonElement All => _root;

    public JsonElement Projects => _root.GetProperty("projects");

    public JsonElement? FindProject(string slug)
    {
        foreach (var project in Projects.EnumerateArray())
        {
            if (string.Equals(project.GetProperty("slug").GetString(), slug, StringComparison.OrdinalIgnoreCase))
            {
                return project;
            }
        }

        return null;
    }
}
