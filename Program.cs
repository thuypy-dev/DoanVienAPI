using Microsoft.AspNetCore.Authentication.JwtBearer;//  Thêm using cho JWT Bearer
using Microsoft.IdentityModel.Tokens;// Thêm using cho JWT
using System.Text;
using Microsoft.EntityFrameworkCore;// Thêm using cho Entity Framework Core
using DoanVienAPI.Models;
using Microsoft.OpenApi.Models;// Thêm using cho Swagger
using DoanVienAPI.Data;// Thêm using cho AppDbContext
using Microsoft.AspNetCore.Authentication.Cookies;// Thêm using cho Cookie Authentication
using OfficeOpenXml; // Thêm using cho EPPlus
using System.Threading.RateLimiting; // Thêm using cho Rate Limiting

//  đọc file .env vào Environment Variables
var envFilePath = Path.Combine(Directory.GetCurrentDirectory(), ".env");
if (File.Exists(envFilePath))
{
    foreach (var line in File.ReadAllLines(envFilePath))
    {
        var trimmed = line.Trim();
        if (string.IsNullOrEmpty(trimmed) || trimmed.StartsWith("#")) continue;
        var parts = trimmed.Split('=', 2, StringSplitOptions.RemoveEmptyEntries);
        if (parts.Length == 2)
        {
            var key = parts[0].Trim();
            var val = parts[1].Trim().Trim('"').Trim('\'');
            Environment.SetEnvironmentVariable(key, val);
        }
    }
}

var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");

// Hỗ trợ tự động kết nối CSDL trong môi trường Docker
var dbHost = Environment.GetEnvironmentVariable("DB_HOST") 
    ?? Environment.GetEnvironmentVariable("DB_SERVER") 
    ?? builder.Configuration["DB_HOST"] 
    ?? builder.Configuration["DB_SERVER"];

if (!string.IsNullOrEmpty(dbHost))
{
    var dbPort = Environment.GetEnvironmentVariable("DB_PORT") ?? builder.Configuration["DB_PORT"] ?? "1433";
    var dbName = Environment.GetEnvironmentVariable("DB_NAME") ?? builder.Configuration["DB_NAME"] ?? "DoanVienDB";
    var dbUser = Environment.GetEnvironmentVariable("DB_USER") ?? builder.Configuration["DB_USER"] ?? "sa";
    var dbPass = Environment.GetEnvironmentVariable("DB_PASSWORD") 
        ?? Environment.GetEnvironmentVariable("MSSQL_SA_PASSWORD") 
        ?? builder.Configuration["DB_PASSWORD"] 
        ?? builder.Configuration["MSSQL_SA_PASSWORD"] 
        ?? "your_strong_password_here";
    connectionString = $"Server={dbHost},{dbPort};Database={dbName};User Id={dbUser};Password={dbPass};TrustServerCertificate=True;";
}
// Tránh website lạ gọi API
var domain = Environment.GetEnvironmentVariable("DOMAIN");
var allowedOrigins = builder.Environment.IsDevelopment()
    ? new[] { "http://localhost:3002", "http://localhost:3000" }
    : new[] { $"https://{domain}", $"https://www.{domain}" };

// Đăng ký AppDbContext (sẽ tự tìm trong folder Models)
builder.Services.AddDbContext<AppDbContext>(o => o.UseSqlServer(connectionString));
builder.Services.AddEndpointsApiExplorer();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll",
        policy => policy
            .WithOrigins(allowedOrigins)
            .AllowAnyMethod()
            .AllowAnyHeader()
            .AllowCredentials()); 
});
// 1. CẤU HÌNH SWAGGER (OpenAPI)
builder.Services.AddSwaggerGen(option =>
{
    option.SwaggerDoc("v1", new OpenApiInfo { Title = "DoanVien API", Version = "v1" });

    // 1. Định nghĩa Security
    //  KHÔNG CÓ thuộc tính Reference
    option.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        In = ParameterLocation.Header,
        Description = "Vui lòng nhập Token vào ô bên dưới (Ví dụ: Bearer eyJ...)",
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        BearerFormat = "JWT",
        Scheme = "Bearer"
    });

    // 2. Yêu cầu bảo mật 
    option.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            new string[]{}
        }
    });
});
// --- 2. CẤU HÌNH CẢ COOKIE (CHO WEB) VÀ JWT (CHO APP) ---
builder.Services.AddAuthentication(options =>
{
    options.DefaultScheme = CookieAuthenticationDefaults.AuthenticationScheme;
    options.DefaultAuthenticateScheme = CookieAuthenticationDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = CookieAuthenticationDefaults.AuthenticationScheme;
})
.AddCookie(CookieAuthenticationDefaults.AuthenticationScheme, options =>
{
    options.LoginPath = "/Account/Login";
    options.AccessDeniedPath = "/Account/AccessDenied";
    options.ExpireTimeSpan = TimeSpan.FromMinutes(30);
    options.Events.OnRedirectToLogin = context =>
    {
        if (context.Request.Path.StartsWithSegments("/api") || context.Request.Path.StartsWithSegments("/chathub"))
        {
            context.Response.StatusCode = StatusCodes.Status401Unauthorized;
            return Task.CompletedTask;
        }
        context.Response.Redirect(context.RedirectUri);
        return Task.CompletedTask;
    };
    options.Events.OnRedirectToAccessDenied = context =>
    {
        if (context.Request.Path.StartsWithSegments("/api") || context.Request.Path.StartsWithSegments("/chathub"))
        {
            context.Response.StatusCode = StatusCodes.Status403Forbidden;
            return Task.CompletedTask;
        }
        context.Response.Redirect(context.RedirectUri);
        return Task.CompletedTask;
    };
})
.AddJwtBearer(JwtBearerDefaults.AuthenticationScheme, options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = builder.Configuration["Jwt:Issuer"],
        ValidAudience = builder.Configuration["Jwt:Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"]))
    };
    options.Events = new JwtBearerEvents
    {
        OnMessageReceived = context =>
        {
            var accessToken = context.Request.Query["access_token"];
            var path = context.HttpContext.Request.Path;
            if (!string.IsNullOrEmpty(accessToken) && path.StartsWithSegments("/chathub"))
            {
                context.Token = accessToken;
            }
            else if (context.Request.Cookies.TryGetValue("access_token", out var cookieToken))
            {
                context.Token = cookieToken;
            }
            return Task.CompletedTask;
        }
    };
});
// 2.2 CẤU HÌNH RATE LIMITING
builder.Services.AddSignalR();

// 2.3 CẤU HÌNH AI BOT SERVICE
builder.Services.AddHttpClient();
builder.Services.AddSingleton<DoanVienAPI.Services.IAiBotService, DoanVienAPI.Services.AiBotService>();
builder.Services.AddScoped<DoanVienAPI.Services.IEmailService, DoanVienAPI.Services.EmailService>();
// 2.4 CẤU HÌNH RATE LIMITING
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.AddPolicy("AuthPolicy", context =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 10,                // Tối đa 10 lần / phút mỗi IP
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0
            }));
});

// 3. CẤU HÌNH CONTROLLER VÀ VIEW
builder.Services.AddControllersWithViews();

// 4. CẤU HÌNH EPPlus (đọc/ghi Excel)
ExcelPackage.License.SetNonCommercialPersonal("DoanVienAPI");

var app = builder.Build();

// Tự động kiểm tra và áp dụng Migration + Seed dữ liệu khi khởi động
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    var logger = services.GetRequiredService<ILogger<Program>>();
    var context = services.GetRequiredService<AppDbContext>();

    // Thử lại tối đa 15 lần (chờ tối đa 75 giây) để SQL Server trong Docker kịp khởi động sẵn sàng
    for (int retry = 1; retry <= 15; retry++)
    {
        try
        {
            logger.LogInformation(" Đang kiểm tra và áp dụng Migration database (Lần {Retry}/15)...", retry);
            context.Database.Migrate();
            logger.LogInformation(" Database Migration thành công!");
            break;
        }
        catch (Exception ex)
        {
            logger.LogWarning(" SQL Server chưa sẵn sàng: {Message}", ex.Message);
            if (retry == 15)
            {
                logger.LogError(ex, " Không thể kết nối cơ sở dữ liệu sau 15 lần thử.");
            }
            else
            {
                System.Threading.Thread.Sleep(5000);
            }
        }
    }
}

// 2. CẤU HÌNH SWAGGER
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// Phục vụ Static Files & Single Page Application (SPA)
app.UseDefaultFiles();
app.UseStaticFiles(); 
app.UseRouting();
// Thêm middleware Rate Limiting
app.UseRateLimiter();
// Cấu hình CORS
app.UseCors("AllowAll");

// Authentication & Authorization
app.UseAuthentication(); 
app.UseAuthorization();

// 1. API Controllers
app.MapControllers();

// 2. SignalR Hub
app.MapHub<DoanVienAPI.Hubs.ChatHub>("/chathub");

// 3. MVC Legacy Routes (dành cho view Razor cũ nếu cần qua /mvc)
app.MapControllerRoute(
    name: "mvc",
    pattern: "mvc/{controller=Admin}/{action=Index}/{id?}");

// 4. SPA Fallback: Mọi route client-side (/, /login, /register, /admin, /admin/hoat-dong, /portal, /chat...)
// sẽ chuyển cho React app xử lý
app.MapFallbackToFile("index.html");

// Chạy ứng dụng
app.Run("http://0.0.0.0:5000");
    