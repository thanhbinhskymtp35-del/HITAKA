using Hitaka.Services.DTOs;
namespace Hitaka.Services.Interfaces;
public interface IProductService { Task<IReadOnlyList<ProductDto>> GetAllAsync(string? category = null); Task<ProductDto?> GetBySlugAsync(string slug); }
