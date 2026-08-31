using System.Text;
using System.Xml.Linq;
using Hitaka.Core.Context;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Mvc;

namespace Hitaka.Api.Controllers;

[ApiController]
public class SitemapController : ControllerBase
{
    private readonly HitakaDbContext _context;
    private readonly IConfiguration _configuration;

    public SitemapController(HitakaDbContext context, IConfiguration configuration)
    {
        _context = context;
        _configuration = configuration;
    }

    [HttpGet("sitemap.xml")]
    [HttpGet("api/sitemap.xml")]
    [Produces("application/xml")]
    public async Task<IActionResult> GetSitemapXml()
    {
        var baseUrl = _configuration["ClientBaseUrl"]?.TrimEnd('/') ?? "https://hitaka.vn";
        XNamespace ns = "http://www.sitemaps.org/schemas/sitemap/0.9";

        var urlset = new XElement(ns + "urlset");

        // 1. Static main pages
        urlset.Add(new XElement(ns + "url",
            new XElement(ns + "loc", $"{baseUrl}/"),
            new XElement(ns + "lastmod", DateTime.UtcNow.ToString("yyyy-MM-dd")),
            new XElement(ns + "changefreq", "daily"),
            new XElement(ns + "priority", "1.0")
        ));

        urlset.Add(new XElement(ns + "url",
            new XElement(ns + "loc", $"{baseUrl}/gioi-thieu"),
            new XElement(ns + "lastmod", DateTime.UtcNow.ToString("yyyy-MM-dd")),
            new XElement(ns + "changefreq", "weekly"),
            new XElement(ns + "priority", "0.9")
        ));

        urlset.Add(new XElement(ns + "url",
            new XElement(ns + "loc", $"{baseUrl}/san-pham"),
            new XElement(ns + "lastmod", DateTime.UtcNow.ToString("yyyy-MM-dd")),
            new XElement(ns + "changefreq", "daily"),
            new XElement(ns + "priority", "0.9")
        ));

        urlset.Add(new XElement(ns + "url",
            new XElement(ns + "loc", $"{baseUrl}/tin-tuc"),
            new XElement(ns + "lastmod", DateTime.UtcNow.ToString("yyyy-MM-dd")),
            new XElement(ns + "changefreq", "daily"),
            new XElement(ns + "priority", "0.8")
        ));

        urlset.Add(new XElement(ns + "url",
            new XElement(ns + "loc", $"{baseUrl}/lien-he"),
            new XElement(ns + "lastmod", DateTime.UtcNow.ToString("yyyy-MM-dd")),
            new XElement(ns + "changefreq", "monthly"),
            new XElement(ns + "priority", "0.7")
        ));

        // 2. Product Categories
        var categories = await _context.Categories.AsNoTracking().ToListAsync();
        foreach (var category in categories)
        {
            urlset.Add(new XElement(ns + "url",
                new XElement(ns + "loc", $"{baseUrl}/san-pham?category={Uri.EscapeDataString(category.Slug)}"),
                new XElement(ns + "changefreq", "weekly"),
                new XElement(ns + "priority", "0.8")
            ));
        }

        // 3. Products
        var products = await _context.Products.AsNoTracking()
            .Where(p => p.IsActive)
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync();

        foreach (var product in products)
        {
            urlset.Add(new XElement(ns + "url",
                new XElement(ns + "loc", $"{baseUrl}/san-pham/{Uri.EscapeDataString(product.Slug)}"),
                new XElement(ns + "lastmod", product.CreatedAt.ToString("yyyy-MM-dd")),
                new XElement(ns + "changefreq", "weekly"),
                new XElement(ns + "priority", "0.9")
            ));
        }

        // 4. Articles
        var articles = await _context.Articles.AsNoTracking()
            .OrderByDescending(a => a.CreatedAt)
            .ToListAsync();

        foreach (var article in articles)
        {
            urlset.Add(new XElement(ns + "url",
                new XElement(ns + "loc", $"{baseUrl}/tin-tuc/{Uri.EscapeDataString(article.Slug)}"),
                new XElement(ns + "lastmod", article.CreatedAt.ToString("yyyy-MM-dd")),
                new XElement(ns + "changefreq", "monthly"),
                new XElement(ns + "priority", "0.8")
            ));
        }

        var doc = new XDocument(new XDeclaration("1.0", "utf-8", "yes"), urlset);
        return Content(doc.ToString(), "application/xml", Encoding.UTF8);
    }

    [HttpGet("robots.txt")]
    [HttpGet("api/robots.txt")]
    [Produces("text/plain")]
    public IActionResult GetRobotsTxt()
    {
        var baseUrl = _configuration["ClientBaseUrl"]?.TrimEnd('/') ?? "https://hitaka.vn";
        var robotsContent = $"User-agent: *\nAllow: /\n\nSitemap: {baseUrl}/sitemap.xml\n";
        return Content(robotsContent, "text/plain", Encoding.UTF8);
    }
}
