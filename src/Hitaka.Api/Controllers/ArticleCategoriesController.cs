using Hitaka.Api.Hubs;
using Hitaka.Core.Context;
using Hitaka.Core.Entities;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;

namespace Hitaka.Api.Controllers;

[ApiController]
[Route("api/article-categories")]
public class ArticleCategoriesController(HitakaDbContext db, IHubContext<HitakaHub> hub) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await db.ArticleCategories.OrderBy(x => x.Name).ToListAsync());

    [HttpPost]
    public async Task<IActionResult> Create(ArticleCategory item)
    {
        item.Id = 0;
        db.ArticleCategories.Add(item);
        await db.SaveChangesAsync();

        await hub.Clients.All.SendAsync("ArticleCategoryChanged", new { action = "created", id = item.Id, name = item.Name, slug = item.Slug });

        return Ok(item);
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, ArticleCategory input)
    {
        var item = await db.ArticleCategories.FindAsync(id);
        if (item is null) return NotFound();
        item.Name = input.Name;
        item.Slug = input.Slug;
        await db.SaveChangesAsync();

        await hub.Clients.All.SendAsync("ArticleCategoryChanged", new { action = "updated", id = item.Id, name = item.Name, slug = item.Slug });

        return Ok(item);
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var item = await db.ArticleCategories.FindAsync(id);
        if (item is null) return NotFound();
        if (await db.Articles.AnyAsync(x => x.CategoryId == id))
            return Conflict("Không thể xóa danh mục đang có bài viết.");
        db.ArticleCategories.Remove(item);
        await db.SaveChangesAsync();

        await hub.Clients.All.SendAsync("ArticleCategoryChanged", new { action = "deleted", id });

        return NoContent();
    }
}
