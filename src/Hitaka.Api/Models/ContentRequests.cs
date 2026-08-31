using Microsoft.AspNetCore.Http;

namespace Hitaka.Api.Models;

public class ProductRequest
{
    public string Name { get; set; } = "";
    public string? Composition { get; set; }
    public string? UsageInstructions { get; set; }
    public string? Dosage { get; set; }
    public int CategoryId { get; set; }
    public bool IsActive { get; set; } = true;
    public IFormFile? Image { get; set; }
}

public class ArticleRequest
{
    public string Title { get; set; } = "";
    public string? Summary { get; set; }
    public string Content { get; set; } = "";
    public int CategoryId { get; set; }
    public string Author { get; set; } = "HITAKA JSC";
    public IFormFile? Thumbnail { get; set; }
}
