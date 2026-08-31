namespace Hitaka.Core.Entities;
public class ArticleCategory { public int Id { get; set; } public string Name { get; set; } = ""; public string Slug { get; set; } = ""; public ICollection<Article> Articles { get; set; } = []; }
