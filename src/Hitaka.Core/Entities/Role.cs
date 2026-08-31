namespace Hitaka.Core.Entities;
public class Role { public int Id { get; set; } public string Name { get; set; } = "Admin"; public ICollection<User> Users { get; set; } = []; }
