using Hitaka.Services.Interfaces; using Microsoft.AspNetCore.Mvc;
namespace Hitaka.Api.Controllers;
[ApiController][Route("api/products")]
public class ProductsController(IProductService products) : ControllerBase { [HttpGet] public async Task<IActionResult> GetAll([FromQuery]string? category) => Ok(await products.GetAllAsync(category)); [HttpGet("{slug}")] public async Task<IActionResult> GetBySlug(string slug) { var result=await products.GetBySlugAsync(slug); return result is null ? NotFound() : Ok(result); } }
