using Hitaka.Api.Hubs;
using Hitaka.Core.Context;
using Hitaka.Core.Entities;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;

namespace Hitaka.Api.Controllers;

[ApiController]
[Route("api/categories")]
public class CategoriesController(HitakaDbContext db, IHubContext<HitakaHub> hub) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await db.Categories.OrderBy(x => x.Name).ToListAsync());

    [HttpGet("{id:int}")]
    public async Task<IActionResult> Get(int id)
    {
        var item = await db.Categories.FindAsync(id);
        return item is null ? NotFound() : Ok(item);
    }

    [HttpPost]
    public async Task<IActionResult> Create(Category item)
    {
        item.Id = 0;
        db.Categories.Add(item);
        await db.SaveChangesAsync();

        await hub.Clients.All.SendAsync("CategoryChanged", new { action = "created", id = item.Id, name = item.Name, slug = item.Slug });

        return CreatedAtAction(nameof(Get), new { id = item.Id }, item);
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, Category input)
    {
        var item = await db.Categories.FindAsync(id);
        if (item is null) return NotFound();
        item.Name = input.Name;
        item.Slug = input.Slug;
        item.Description = input.Description;
        item.ParentId = input.ParentId;
        await db.SaveChangesAsync();

        await hub.Clients.All.SendAsync("CategoryChanged", new { action = "updated", id = item.Id, name = item.Name, slug = item.Slug });

        return Ok(item);
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var item = await db.Categories.FindAsync(id);
        if (item is null) return NotFound();
        if (await db.Products.AnyAsync(x => x.CategoryId == id))
            return Conflict("Không thể xóa danh mục đang có sản phẩm.");
        db.Categories.Remove(item);
        await db.SaveChangesAsync();

        await hub.Clients.All.SendAsync("CategoryChanged", new { action = "deleted", id });

        return NoContent();
    }
}
