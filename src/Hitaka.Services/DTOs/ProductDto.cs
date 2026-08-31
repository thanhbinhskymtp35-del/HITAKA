namespace Hitaka.Services.DTOs;
public record ProductDto(int Id, string Name, string Slug, string? Composition, string? Dosage, string? ImageUrl, string CategoryName, ProductCategoryDto Category);
public record ProductCategoryDto(int Id, string Name, string Slug);
public record CreateProductDto(string Name, string Slug, string? Composition, string? UsageInstructions, string? Dosage, string? ImageUrl, int CategoryId);
