using Hitaka.Api.Hubs;
using Hitaka.Core.Context;
using Hitaka.Services.Interfaces;
using Hitaka.Services.Services;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddSignalR();

// Connection string: Ưu tiên POSTGRES_CONNECTION_STRING -> ConnectionStrings:DefaultConnection -> Biến DB_HOST cấu thành
var connectionString = builder.Configuration["POSTGRES_CONNECTION_STRING"]
    ?? builder.Configuration.GetConnectionString("DefaultConnection")
    ?? $"Host={builder.Configuration["DB_HOST"] ?? "postgres"};Port={builder.Configuration["DB_PORT"] ?? "5432"};Database={builder.Configuration["POSTGRES_DB"] ?? "hitaka"};Username={builder.Configuration["POSTGRES_USER"] ?? "postgres"};Password={builder.Configuration["POSTGRES_PASSWORD"] ?? "postgres"}";

builder.Services.AddDbContext<HitakaDbContext>(o =>
    o.UseNpgsql(connectionString));

builder.Services.AddScoped<IProductService, ProductService>();

builder.Services.AddCors(o => o.AddPolicy("frontend", p =>
    p.SetIsOriginAllowed(_ => true)
     .AllowAnyHeader()
     .AllowAnyMethod()
     .AllowCredentials()));

var app = builder.Build();

// Tự động đảm bảo thư mục uploads tồn tại
var uploadsDir = Path.Combine(app.Environment.WebRootPath ?? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot"), "uploads");
Directory.CreateDirectory(uploadsDir);
Directory.CreateDirectory(Path.Combine(uploadsDir, "products"));
Directory.CreateDirectory(Path.Combine(uploadsDir, "articles"));

// Tự động Migrate Database khi khởi động container
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<HitakaDbContext>();
    try
    {
        db.Database.Migrate();
        app.Logger.LogInformation("Database migration applied successfully.");
    }
    catch (Exception ex)
    {
        app.Logger.LogError(ex, "An error occurred while applying database migrations.");
    }
}

app.UseSwagger();
app.UseSwaggerUI();
app.UseCors("frontend");
app.UseStaticFiles();

app.MapControllers();
app.MapHub<HitakaHub>("/hubs/hitaka");
app.MapGet("/api/health", () => Results.Ok(new { status = "healthy", service = "HITAKA API", realtime = "SignalR Active", timestamp = DateTime.UtcNow }));

app.Run();
