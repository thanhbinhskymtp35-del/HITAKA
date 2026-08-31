namespace Hitaka.Core.Entities;
public class ContactForm { public int Id { get; set; } public string FullName { get; set; } = ""; public string Phone { get; set; } = ""; public string? Email { get; set; } public string? Subject { get; set; } public string Message { get; set; } = ""; public string Status { get; set; } = "New"; public DateTime CreatedAt { get; set; } = DateTime.UtcNow; }
