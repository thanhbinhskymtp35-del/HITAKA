using Hitaka.Api.Hubs;
using Hitaka.Api.Models;
using Hitaka.Core.Context;
using Hitaka.Core.Entities;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;

namespace Hitaka.Api.Controllers;

[ApiController]
[Route("api/manage/products")]
public class ProductsCrudController(HitakaDbContext db, IHubContext<HitakaHub> hub) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await db.Products
        .AsNoTracking()
        .OrderByDescending(x => x.CreatedAt)
        .Select(x => new { x.Id, x.Name, x.Slug, x.Composition, x.UsageInstructions, x.Dosage, x.ImageUrl, x.CategoryId, CategoryName = x.Category!.Name, x.IsActive, x.CreatedAt })
        .ToListAsync());

    [HttpPost]
    public async Task<IActionResult> Create([FromForm] ProductRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Name)) return BadRequest("Tên sản phẩm là bắt buộc.");
        if (!await db.Categories.AnyAsync(x => x.Id == request.CategoryId))
            return BadRequest("Sản phẩm bắt buộc phải có danh mục hợp lệ.");
        var slug = await CreateUniqueSlugAsync(request.Name);
        var item = new Product { Name = request.Name.Trim(), Slug = slug, Composition = request.Composition, UsageInstructions = request.UsageInstructions, Dosage = request.Dosage, CategoryId = request.CategoryId, IsActive = request.IsActive, ImageUrl = await SaveImageAsync(request.Image, "products") };
        item.Id = 0;
        item.CreatedAt = DateTime.UtcNow;
        db.Products.Add(item);
        await db.SaveChangesAsync();

        await hub.Clients.All.SendAsync("ProductChanged", new { action = "created", id = item.Id, name = item.Name, slug = item.Slug });

        return CreatedAtAction(nameof(GetAll), new { id = item.Id }, new { item.Id, item.Name, item.Slug, item.Composition, item.UsageInstructions, item.Dosage, item.ImageUrl, item.CategoryId, item.IsActive, item.CreatedAt });
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromForm] ProductRequest request)
    {
        var item = await db.Products.FindAsync(id);
        if (item is null) return NotFound();
        if (!await db.Categories.AnyAsync(x => x.Id == request.CategoryId))
            return BadRequest("Sản phẩm bắt buộc phải có danh mục hợp lệ.");
        item.Name = request.Name.Trim(); item.Slug = await CreateUniqueSlugAsync(request.Name, id); item.Composition = request.Composition;
        item.UsageInstructions = request.UsageInstructions; item.Dosage = request.Dosage;
        if (request.Image is not null) item.ImageUrl = await SaveImageAsync(request.Image, "products");
        item.CategoryId = request.CategoryId; item.IsActive = request.IsActive;
        await db.SaveChangesAsync();

        await hub.Clients.All.SendAsync("ProductChanged", new { action = "updated", id = item.Id, name = item.Name, slug = item.Slug });

        return Ok(new { item.Id, item.Name, item.Slug, item.Composition, item.UsageInstructions, item.Dosage, item.ImageUrl, item.CategoryId, item.IsActive, item.CreatedAt });
    }

    private async Task<string> CreateUniqueSlugAsync(string name, int? exceptId = null)
    {
        var slug = Slugify(name); var candidate = slug; var index = 2;
        while (await db.Products.AnyAsync(x => x.Slug == candidate && x.Id != exceptId)) candidate = $"{slug}-{index++}";
        return candidate;
    }

    private async Task<string?> SaveImageAsync(IFormFile? file, string folder)
    {
        if (file is null || file.Length == 0) return null;
        var allowed = new[] { ".jpg", ".jpeg", ".png", ".webp" }; var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!allowed.Contains(extension)) throw new BadHttpRequestException("Chỉ hỗ trợ ảnh JPG, PNG hoặc WEBP.");
        var directory = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads", folder); Directory.CreateDirectory(directory);
        var filename = $"{Guid.NewGuid():N}{extension}"; await using var stream = System.IO.File.Create(Path.Combine(directory, filename)); await file.CopyToAsync(stream); return $"/uploads/{folder}/{filename}";
    }

    private static string Slugify(string value) => new string(value.Trim().ToLowerInvariant().Normalize(System.Text.NormalizationForm.FormD).Where(c => System.Globalization.CharUnicodeInfo.GetUnicodeCategory(c) != System.Globalization.UnicodeCategory.NonSpacingMark).ToArray()).Replace("đ", "d").Replace("Đ", "d").Aggregate(new System.Text.StringBuilder(), (builder, character) => { builder.Append(char.IsLetterOrDigit(character) ? character : '-'); return builder; }).ToString().Trim('-');

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var item = await db.Products.FindAsync(id);
        if (item is null) return NotFound();
        db.Products.Remove(item);
        await db.SaveChangesAsync();

        await hub.Clients.All.SendAsync("ProductChanged", new { action = "deleted", id });

        return NoContent();
    }
}
