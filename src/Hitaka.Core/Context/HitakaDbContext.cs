using Hitaka.Core.Entities;
using Microsoft.EntityFrameworkCore;
namespace Hitaka.Core.Context;
public class HitakaDbContext(DbContextOptions<HitakaDbContext> options) : DbContext(options) {
 public DbSet<Product> Products => Set<Product>(); public DbSet<Category> Categories => Set<Category>(); public DbSet<Article> Articles => Set<Article>(); public DbSet<ArticleCategory> ArticleCategories => Set<ArticleCategory>(); public DbSet<Distributor> Distributors => Set<Distributor>(); public DbSet<ContactForm> ContactForms => Set<ContactForm>(); public DbSet<CompanyProfile> CompanyProfiles => Set<CompanyProfile>(); public DbSet<User> Users => Set<User>(); public DbSet<Role> Roles => Set<Role>();
 protected override void OnModelCreating(ModelBuilder modelBuilder) { modelBuilder.Entity<Category>().HasOne(x=>x.Parent).WithMany().HasForeignKey(x=>x.ParentId).OnDelete(DeleteBehavior.Restrict); modelBuilder.Entity<Product>().HasIndex(x=>x.Slug).IsUnique(); modelBuilder.Entity<Article>().HasIndex(x=>x.Slug).IsUnique(); }
}
