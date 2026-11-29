using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authentication;
using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using DoanVienAPI.Data;

namespace DoanVienAPI.Controllers
{
    public class AccountController : Controller
    {
        private readonly AppDbContext _context;

        public AccountController(AppDbContext context)
        {
            _context = context;
        }

        // 1. Hiển thị trang đăng nhập
        [HttpGet]
        public IActionResult Login()
        {
            if (User.Identity != null && User.Identity.IsAuthenticated)
            {
                return RedirectToAction("Index", "Admin");
            }
            return View();
        }

        // 2. Xử lý khi bấm nút Đăng nhập
        [HttpPost]
        public async Task<IActionResult> Login(string username, string password)
        {
            if (string.IsNullOrWhiteSpace(username) || string.IsNullOrWhiteSpace(password))
            {
                ViewBag.Error = "Vui lòng nhập tài khoản và mật khẩu!";
                return View();
            }

            var sinhVien = await _context.SinhViens
                .FirstOrDefaultAsync(sv => sv.MSSV.ToLower() == username.Trim().ToLower());

            if (sinhVien == null || !BCrypt.Net.BCrypt.Verify(password, sinhVien.Password))
            {
                ViewBag.Error = "Tài khoản hoặc mật khẩu không đúng!";
                return View();
            }

            bool isCadre = (!string.IsNullOrEmpty(sinhVien.ChucVuDoan) && sinhVien.ChucVuDoan != "DoanVien") 
                           || string.Equals(sinhVien.MSSV, "admin", StringComparison.OrdinalIgnoreCase);

            if (!isCadre)
            {
                ViewBag.Error = "Tài khoản của bạn không có quyền truy cập trang quản trị!";
                return View();
            }

            // Tạo thông tin người dùng (Claims)
            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier, sinhVien.Id.ToString()),
                new Claim(ClaimTypes.Name, sinhVien.HoTen),
                new Claim(ClaimTypes.Role, "Admin"),
                new Claim("MSSV", sinhVien.MSSV),
                new Claim("ChucVuDoan", sinhVien.ChucVuDoan ?? "BiThu")
            };

            var claimsIdentity = new ClaimsIdentity(claims, CookieAuthenticationDefaults.AuthenticationScheme);
            var authProperties = new AuthenticationProperties
            {
                IsPersistent = true,
                ExpiresUtc = DateTimeOffset.UtcNow.AddHours(24)
            };

            // Ghi Cookie đăng nhập
            await HttpContext.SignInAsync(
                CookieAuthenticationDefaults.AuthenticationScheme,
                new ClaimsPrincipal(claimsIdentity),
                authProperties);

            return RedirectToAction("Index", "Admin");
        }

        // 3. Đăng xuất
        public async Task<IActionResult> Logout()
        {
            await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
            return RedirectToAction("Login", "Account");
        }

        // 4. Trang từ chối quyền truy cập (Access Denied)
        [HttpGet]
        public IActionResult AccessDenied()
        {
            return View();
        }
    }
}
