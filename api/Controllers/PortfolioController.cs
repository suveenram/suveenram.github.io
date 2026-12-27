using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using SuveenRam.Portfolio.Api.Content;

namespace SuveenRam.Portfolio.Api.Controllers;

/// <summary>The content of the site as JSON, for any other app that wants it.</summary>
[ApiController]
[Route("api")]
public sealed class PortfolioController(PortfolioStore store) : ControllerBase
{
    [HttpGet("portfolio")]
    [ResponseCache(Duration = 300)]
    public ActionResult<JsonElement> GetAll() => store.All;

    [HttpGet("projects")]
    [ResponseCache(Duration = 300)]
    public ActionResult<JsonElement> GetProjects() => store.Projects;

    [HttpGet("projects/{slug}")]
    public ActionResult<JsonElement> GetProject(string slug) =>
        store.FindProject(slug) is { } project ? project : NotFound();
}
