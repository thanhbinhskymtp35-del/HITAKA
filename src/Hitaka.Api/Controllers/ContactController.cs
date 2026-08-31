using Hitaka.Api.Hubs;
using Hitaka.Core.Context;
using Hitaka.Core.Entities;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;

namespace Hitaka.Api.Controllers;

[ApiController]
[Route("api/contact")]
public class ContactController(HitakaDbContext db, IHubContext<HitakaHub> hub) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await db.ContactForms.AsNoTracking().OrderByDescending(x => x.CreatedAt).ToListAsync());

    [HttpPost]
    public async Task<IActionResult> Create(ContactForm form)
    {
        if (string.IsNullOrWhiteSpace(form.FullName) || string.IsNullOrWhiteSpace(form.Phone) || string.IsNullOrWhiteSpace(form.Message))
            return BadRequest("Họ tên, số điện thoại và nội dung là bắt buộc.");
        form.Id = 0; form.Status = "New"; form.CreatedAt = DateTime.UtcNow;
        db.ContactForms.Add(form);
        await db.SaveChangesAsync();

        await hub.Clients.All.SendAsync("ContactReceived", new
        {
            form.Id,
            form.FullName,
            form.Phone,
            form.Email,
            form.Subject,
            form.Message,
            form.Status,
            form.CreatedAt
        });

        return CreatedAtAction(nameof(GetAll), new { id = form.Id }, new { form.Id, message = "Cảm ơn bạn. HITAKA sẽ liên hệ trong thời gian sớm nhất." });
    }

    [HttpPut("{id:int}/status")]
    public async Task<IActionResult> UpdateStatus(int id, [FromBody] string status)
    {
        var form = await db.ContactForms.FindAsync(id);
        if (form is null) return NotFound();
        form.Status = status;
        await db.SaveChangesAsync();

        await hub.Clients.All.SendAsync("ContactStatusChanged", new { id, status, action = "updated" });

        return Ok(form);
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var form = await db.ContactForms.FindAsync(id);
        if (form is null) return NotFound();
        db.ContactForms.Remove(form);
        await db.SaveChangesAsync();

        await hub.Clients.All.SendAsync("ContactStatusChanged", new { id, action = "deleted" });

        return NoContent();
    }
}
