using Hitaka.Api.Hubs;
using Hitaka.Api.Models;
using Hitaka.Core.Context;
using Hitaka.Core.Entities;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;

namespace Hitaka.Api.Controllers;

[ApiController]
[Route("api/articles")]
public class ArticlesController(HitakaDbContext db, IHubContext<HitakaHub> hub) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] int? categoryId)
    {
        var query = db.Articles.AsNoTracking().AsQueryable();
        if (categoryId.HasValue) query = query.Where(x => x.CategoryId == categoryId);
        return Ok(await query.OrderByDescending(x => x.CreatedAt).Select(x => new
        {
            x.Id, x.Title, x.Slug, x.Summary, x.Content, x.Thumbnail, x.CategoryId,
            Category = new { x.Category!.Id, x.Category.Name, x.Category.Slug }, x.Author, x.CreatedAt
        }).ToListAsync());
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> Get(int id)
    {
        var item = await db.Articles.AsNoTracking().Where(x => x.Id == id).Select(x => new
        {
            x.Id, x.Title, x.Slug, x.Summary, x.Content, x.Thumbnail, x.CategoryId,
            Category = new { x.Category!.Id, x.Category.Name, x.Category.Slug }, x.Author, x.CreatedAt
        }).FirstOrDefaultAsync();
        return item is null ? NotFound() : Ok(item);
    }

    [HttpGet("by-slug/{slug}")]
    public async Task<IActionResult> GetBySlug(string slug)
    {
        var item = await db.Articles.AsNoTracking().Where(x => x.Slug == slug).Select(x => new
        {
            x.Id, x.Title, x.Slug, x.Summary, x.Content, x.Thumbnail, x.CategoryId,
            Category = new { x.Category!.Id, x.Category.Name, x.Category.Slug }, x.Author, x.CreatedAt
        }).FirstOrDefaultAsync();
        return item is null ? NotFound() : Ok(item);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromForm] ArticleRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Title) || string.IsNullOrWhiteSpace(request.Content)) return BadRequest("Tiêu đề và nội dung bài viết là bắt buộc.");
        if (!await db.ArticleCategories.AnyAsync(x => x.Id == request.CategoryId)) return BadRequest("Bài viết bắt buộc phải có danh mục tin tức hợp lệ.");
        var item = new Article { Title = request.Title.Trim(), Slug = await CreateUniqueSlugAsync(request.Title), Summary = request.Summary, Content = request.Content, CategoryId = request.CategoryId, Author = request.Author, Thumbnail = await SaveImageAsync(request.Thumbnail) };
        db.Articles.Add(item); await db.SaveChangesAsync();

        await hub.Clients.All.SendAsync("ArticleChanged", new { action = "created", id = item.Id, title = item.Title, slug = item.Slug });

        return CreatedAtAction(nameof(Get), new { id = item.Id }, new { item.Id, item.Title, item.Slug, item.Summary, item.Content, item.Thumbnail, item.CategoryId, item.Author, item.CreatedAt });
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromForm] ArticleRequest request)
    {
        var item = await db.Articles.FindAsync(id); if (item is null) return NotFound();
        if (!await db.ArticleCategories.AnyAsync(x => x.Id == request.CategoryId)) return BadRequest("Bài viết bắt buộc phải có danh mục tin tức hợp lệ.");
        item.Title = request.Title.Trim(); item.Slug = await CreateUniqueSlugAsync(request.Title, id); item.Summary = request.Summary; item.Content = request.Content; item.CategoryId = request.CategoryId; item.Author = request.Author;
        if (request.Thumbnail is not null) item.Thumbnail = await SaveImageAsync(request.Thumbnail);
        await db.SaveChangesAsync();

        await hub.Clients.All.SendAsync("ArticleChanged", new { action = "updated", id = item.Id, title = item.Title, slug = item.Slug });

        return Ok(new { item.Id, item.Title, item.Slug, item.Summary, item.Content, item.Thumbnail, item.CategoryId, item.Author, item.CreatedAt });
    }

    private async Task<string> CreateUniqueSlugAsync(string title, int? exceptId = null)
    {
        var slug = Slugify(title); var candidate = slug; var index = 2;
        while (await db.Articles.AnyAsync(x => x.Slug == candidate && x.Id != exceptId)) candidate = $"{slug}-{index++}";
        return candidate;
    }

    private async Task<string?> SaveImageAsync(IFormFile? file)
    {
        if (file is null || file.Length == 0) return null;
        var allowed = new[] { ".jpg", ".jpeg", ".png", ".webp" }; var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!allowed.Contains(extension)) throw new BadHttpRequestException("Chỉ hỗ trợ ảnh JPG, PNG hoặc WEBP.");
        var directory = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads", "articles"); Directory.CreateDirectory(directory);
        var filename = $"{Guid.NewGuid():N}{extension}"; await using var stream = System.IO.File.Create(Path.Combine(directory, filename)); await file.CopyToAsync(stream); return $"/uploads/articles/{filename}";
    }

    private static string Slugify(string value) => new string(value.Trim().ToLowerInvariant().Normalize(System.Text.NormalizationForm.FormD).Where(c => System.Globalization.CharUnicodeInfo.GetUnicodeCategory(c) != System.Globalization.UnicodeCategory.NonSpacingMark).ToArray()).Replace("đ", "d").Aggregate(new System.Text.StringBuilder(), (builder, character) => { builder.Append(char.IsLetterOrDigit(character) ? character : '-'); return builder; }).ToString().Trim('-');

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var item = await db.Articles.FindAsync(id);
        if (item is null) return NotFound();
        db.Articles.Remove(item);
        await db.SaveChangesAsync();

        await hub.Clients.All.SendAsync("ArticleChanged", new { action = "deleted", id });

        return NoContent();
    }
}
