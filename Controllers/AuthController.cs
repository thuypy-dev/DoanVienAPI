using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using DoanVienAPI.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using BCrypt.Net;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authentication.Cookies;
using DoanVienAPI.Data;
using DoanVienAPI.Services;
using Google.Apis.Auth;
using Microsoft.AspNetCore.RateLimiting;// Thêm using cho Rate Limiting

namespace DoanVienAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IConfiguration _configuration;
        private readonly IEmailService _emailService;
        private readonly ILogger<AuthController> _logger;
        private readonly IWebHostEnvironment _env;

        public AuthController(
            AppDbContext context, 
            IConfiguration configuration,
            IEmailService emailService,
            ILogger<AuthController> logger,
            IWebHostEnvironment env)
        {
            _context = context;
            _configuration = configuration;
            _emailService = emailService;
            _logger = logger;
            _env = env;
        }

        [HttpPost("login")]
        [EnableRateLimiting("AuthPolicy")]
        public async Task<IActionResult> Login([FromBody] LoginModel model)
        {
            // 1. Kiểm tra dữ liệu đầu vào
            if (string.IsNullOrEmpty(model.Username) || string.IsNullOrEmpty(model.Password))
            {
                return BadRequest("Vui lòng nhập tài khoản và mật khẩu.");
            }

            var sinhVien = await _context.SinhViens
                .FirstOrDefaultAsync(sv => sv.MSSV.ToLower() == model.Username.Trim().ToLower());

            // 2. Kiểm tra thông tin (Logic xác thực)
            if (sinhVien == null)
            {
                return Unauthorized("Tài khoản không tồn tại."); // Mã 401
            }

            bool isValidPassword = BCrypt.Net.BCrypt.Verify(model.Password, sinhVien.Password);

            if (!isValidPassword)
            {
                return Unauthorized("Mật khẩu không đúng.");
            }

            // 3. Nếu đăng nhập đúng -> Tạo Access Token & Refresh Token + Set HttpOnly Cookies
            var (token, refreshToken) = await IssueTokensAsync(sinhVien);

            var isCadre = (!string.IsNullOrEmpty(sinhVien.ChucVuDoan) && sinhVien.ChucVuDoan != "DoanVien") 
                          || string.Equals(sinhVien.MSSV, "admin", StringComparison.OrdinalIgnoreCase);
            var userRole = isCadre ? "Admin" : "SinhVien";

            return Ok(new
            {
                Message = "Đăng nhập thành công!",
                Token = token,
                RefreshToken = refreshToken,
                HoTen = sinhVien.HoTen,
                MSSV = sinhVien.MSSV,
                Lop = sinhVien.Lop,
                ChucVuDoan = sinhVien.ChucVuDoan,
                Role = userRole
            });
        }
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterModel model)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }
            // 1. Kiểm tra MSSV trùng
            if (await _context.SinhViens.AnyAsync(s => s.MSSV == model.MSSV))
            {
                return BadRequest("Mã số sinh viên này đã tồn tại!");
            }

            // 2. (Mới) Kiểm tra Email trùng (nếu cần)
            if (!string.IsNullOrEmpty(model.Email) && await _context.SinhViens.AnyAsync(s => s.Email == model.Email))
            {
                return BadRequest("Email này đã được sử dụng bởi sinh viên khác!");
            }

            // 3. Tạo sinh viên mới
            var sv = new SinhVien
            {
                MSSV = model.MSSV,
                Password = BCrypt.Net.BCrypt.HashPassword(model.Password),
                HoTen = model.HoTen,
                Email = model.Email,
                Lop = model.Lop,
                Khoa = model.Khoa,
                DiemRenLuyenTichLuy = 0
            };

            _context.SinhViens.Add(sv);
            await _context.SaveChangesAsync();

            return Ok(new { Message = "Đăng ký thành công!", Data = sv });
        }
        // Hàm phụ trợ để sinh mã Token
        private string GenerateJwtToken(SinhVien user)
        {
            var jwtSettings = _configuration.GetSection("Jwt");
            var key = Encoding.UTF8.GetBytes(jwtSettings["Key"]!);

            var isCadre = (!string.IsNullOrEmpty(user.ChucVuDoan) && user.ChucVuDoan != "DoanVien") 
                          || string.Equals(user.MSSV, "admin", StringComparison.OrdinalIgnoreCase);
            var userRole = isCadre ? "Admin" : "SinhVien";

            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Name, user.HoTen),
                new Claim(ClaimTypes.Role, userRole),
                new Claim("MSSV", user.MSSV),
                new Claim("Lop", user.Lop ?? ""),
                new Claim("Khoa", user.Khoa ?? ""),
                new Claim("DiemRL", user.DiemRenLuyenTichLuy.ToString()),
                new Claim("Email", user.Email ?? ""),
                new Claim("ChucVuDoan", user.ChucVuDoan ?? "DoanVien")
            };

            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(claims),
                Expires = DateTime.UtcNow.AddMinutes(30),
                Issuer = jwtSettings["Issuer"],
                Audience = jwtSettings["Audience"],
                SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature)
            };

            var tokenHandler = new JwtSecurityTokenHandler();
            var token = tokenHandler.CreateToken(tokenDescriptor);

            return tokenHandler.WriteToken(token);
        }

        // ==========================================
        // 1. ĐỔI MẬT KHẨU (YÊU CẦU ĐĂNG NHẬP)
        // ==========================================
        [HttpPost("change-password")]
        [EnableRateLimiting("AuthPolicy")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme + "," + CookieAuthenticationDefaults.AuthenticationScheme)]
        public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordModel model)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var mssv = User.FindFirst("MSSV")?.Value;
            if (string.IsNullOrEmpty(mssv))
            {
                return Unauthorized(new { message = "Không xác định được danh tính từ token đăng nhập." });
            }

            var sinhVien = await _context.SinhViens.FirstOrDefaultAsync(s => s.MSSV.ToLower() == mssv.ToLower());
            if (sinhVien == null)
            {
                return NotFound(new { message = "Không tìm thấy thông tin sinh viên." });
            }

            bool isValidOldPassword = BCrypt.Net.BCrypt.Verify(model.OldPassword, sinhVien.Password);
            if (!isValidOldPassword)
            {
                return BadRequest(new { message = "Mật khẩu hiện tại không chính xác!" });
            }

            sinhVien.Password = BCrypt.Net.BCrypt.HashPassword(model.NewPassword);
            _context.SinhViens.Update(sinhVien);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Đổi mật khẩu thành công!" });
        }

        // ==========================================
        // 2. QUÊN MẬT KHẨU - GỬI MÃ OTP QUA EMAIL
        // ==========================================
        [HttpPost("forgot-password")]
        [AllowAnonymous]
        [EnableRateLimiting("AuthPolicy")]
        public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordModel model)
        {
            if (string.IsNullOrWhiteSpace(model?.Identifier))
            {
                return BadRequest(new { message = "Vui lòng nhập Email hoặc Mã số sinh viên (MSSV)." });
            }

            var idTrimmed = model.Identifier.Trim();
            var sinhVien = await _context.SinhViens
                .FirstOrDefaultAsync(s => s.Email == idTrimmed || s.MSSV == idTrimmed);

            if (sinhVien == null)
            {
                return NotFound(new { message = "Không tìm thấy tài khoản sinh viên tương ứng với thông tin đã nhập!" });
            }

            if (string.IsNullOrWhiteSpace(sinhVien.Email))
            {
                return BadRequest(new { message = "Tài khoản của bạn chưa cập nhật Email. Vui lòng liên hệ Văn phòng Đoàn để được cấp lại mật khẩu." });
            }

            // Vô hiệu hóa các mã OTP cũ chưa sử dụng
            var oldOtps = await _context.PasswordResetOtps
                .Where(o => o.Email == sinhVien.Email && !o.IsUsed)
                .ToListAsync();
            foreach (var old in oldOtps)
            {
                old.IsUsed = true;
            }

            // Sinh mã OTP 6 số ngẫu nhiên
            var otpCode = System.Security.Cryptography.RandomNumberGenerator.GetInt32(100000, 1000000).ToString();
            var otpEntity = new PasswordResetOtp
            {
                Email = sinhVien.Email,
                MSSV = sinhVien.MSSV,
                OtpCode = otpCode,
                ExpiryTime = DateTime.Now.AddMinutes(10),
                IsUsed = false,
                CreatedAt = DateTime.Now
            };

            _context.PasswordResetOtps.Add(otpEntity);
            await _context.SaveChangesAsync();

            // Gửi email
            await _emailService.SendOtpEmailAsync(sinhVien.Email, sinhVien.HoTen, otpCode);

            var maskedEmail = MaskEmail(sinhVien.Email);

            return Ok(new
            {
                message = $"Mã xác thực OTP đã được gửi đến email {maskedEmail}. Mã có hiệu lực trong 10 phút.",
                email = maskedEmail,
                identifier = sinhVien.MSSV
            });
        }

        // ==========================================
        // 3. XÁC THỰC MÃ OTP
        // ==========================================
        [HttpPost("verify-otp")]
        [EnableRateLimiting("AuthPolicy")]
        [AllowAnonymous]
        public async Task<IActionResult> VerifyOtp([FromBody] VerifyOtpModel model)
        {
            if (string.IsNullOrWhiteSpace(model.Identifier) || string.IsNullOrWhiteSpace(model.OtpCode))
            {
                return BadRequest(new { message = "Vui lòng nhập đầy đủ thông tin và mã OTP." });
            }

            var idTrimmed = model.Identifier.Trim();
            var sinhVien = await _context.SinhViens
                .FirstOrDefaultAsync(s => s.Email == idTrimmed || s.MSSV == idTrimmed);

            if (sinhVien == null)
            {
                return NotFound(new { message = "Không tìm thấy sinh viên tương ứng." });
            }

            var validOtp = await _context.PasswordResetOtps
                .Where(o => o.Email == sinhVien.Email && o.OtpCode == model.OtpCode.Trim() && !o.IsUsed)
                .OrderByDescending(o => o.CreatedAt)
                .FirstOrDefaultAsync();

            if (validOtp == null)
            {
                return BadRequest(new { message = "Mã xác thực OTP không chính xác!" });
            }

            if (validOtp.ExpiryTime < DateTime.Now)
            {
                return BadRequest(new { message = "Mã OTP đã hết hiệu lực (quá hạn 10 phút). Vui lòng yêu cầu gửi lại mã mới!" });
            }

            return Ok(new { success = true, message = "Mã OTP hợp lệ." });
        }

        // ==========================================
        // 4. ĐẶT LẠI MẬT KHẨU MỚI BẰNG OTP
        // ==========================================
        [HttpPost("reset-password")]
        [EnableRateLimiting("AuthPolicy")]
        [AllowAnonymous]
        public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordModel model)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var idTrimmed = model.Identifier.Trim();
            var sinhVien = await _context.SinhViens
                .FirstOrDefaultAsync(s => s.Email == idTrimmed || s.MSSV == idTrimmed);

            if (sinhVien == null)
            {
                return NotFound(new { message = "Không tìm thấy tài khoản sinh viên tương ứng." });
            }

            var validOtp = await _context.PasswordResetOtps
                .Where(o => o.Email == sinhVien.Email && o.OtpCode == model.OtpCode.Trim() && !o.IsUsed)
                .OrderByDescending(o => o.CreatedAt)
                .FirstOrDefaultAsync();

            if (validOtp == null || validOtp.ExpiryTime < DateTime.Now)
            {
                return BadRequest(new { message = "Mã xác thực OTP không đúng hoặc đã quá hạn!" });
            }

            // Đánh dấu mã đã sử dụng
            validOtp.IsUsed = true;

            // Cập nhật mật khẩu mới
            sinhVien.Password = BCrypt.Net.BCrypt.HashPassword(model.NewPassword);
            _context.SinhViens.Update(sinhVien);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Đặt lại mật khẩu thành công! Bạn có thể sử dụng mật khẩu mới để đăng nhập." });
        }

        // ==========================================
        // 5. ĐĂNG NHẬP BẰNG GOOGLE OAUTH
        // ==========================================
        [HttpPost("google-login")]
        [EnableRateLimiting("AuthPolicy")]
        [AllowAnonymous]
        public async Task<IActionResult> GoogleLogin([FromBody] GoogleLoginModel model)
        {
            if (string.IsNullOrWhiteSpace(model?.IdToken))
            {
                return BadRequest(new { message = "Thiếu IdToken từ Google." });
            }

            GoogleJsonWebSignature.Payload payload;
            try
            {
                var googleClientId = Environment.GetEnvironmentVariable("GOOGLE_CLIENT_ID")
                    ?? _configuration["Google:ClientId"];
                var settings = string.IsNullOrWhiteSpace(googleClientId)
                    ? null
                    : new GoogleJsonWebSignature.ValidationSettings { Audience = new[] { googleClientId } };
                payload = await GoogleJsonWebSignature.ValidateAsync(model.IdToken, settings);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Xác thực Google IdToken thất bại: {Message}", ex.Message);
                return Unauthorized(new { message = "Mã xác thực Google không hợp lệ hoặc đã hết hạn!" });
            }

            if (payload == null || string.IsNullOrWhiteSpace(payload.Email))
            {
                return BadRequest(new { message = "Không thể lấy thông tin Email từ tài khoản Google của bạn." });
            }

            var googleEmail = payload.Email.Trim().ToLower();

            // Kiểm tra Email Google đã được đăng ký trong hệ thống chưa
            var sinhVien = await _context.SinhViens
                .FirstOrDefaultAsync(s => s.Email != null && s.Email.ToLower() == googleEmail);

            if (sinhVien == null)
            {
                return NotFound(new
                {
                    message = $"Email '{payload.Email}' chưa được liên kết với bất kỳ tài khoản sinh viên nào trong hệ thống! Vui lòng Đăng ký tài khoản trước.",
                    email = payload.Email,
                    name = payload.Name
                });
            }

            // Cập nhật avatar nếu sinh viên chưa có
            if (string.IsNullOrEmpty(sinhVien.AvatarUrl) && !string.IsNullOrEmpty(payload.Picture))
            {
                sinhVien.AvatarUrl = payload.Picture;
                await _context.SaveChangesAsync();
            }

            // Cấp Access Token & Refresh Token + Set HttpOnly Cookies
            var (token, refreshToken) = await IssueTokensAsync(sinhVien);

            return Ok(new
            {
                Message = "Đăng nhập bằng Google thành công!",
                Token = token,
                RefreshToken = refreshToken,
                HoTen = sinhVien.HoTen,
                MSSV = sinhVien.MSSV,
                Lop = sinhVien.Lop,
                ChucVuDoan = sinhVien.ChucVuDoan
            });
        }

        private string MaskEmail(string email)
        {
            if (string.IsNullOrWhiteSpace(email) || !email.Contains('@')) return email;
            var parts = email.Split('@');
            var name = parts[0];
            var domain = parts[1];

            if (name.Length <= 2)
            {
                return name + "***@" + domain;
            }
            return name.Substring(0, 2) + new string('*', Math.Max(1, name.Length - 4)) + name.Substring(Math.Max(2, name.Length - 2)) + "@" + domain;
        }

        // ==========================================
        // 6. LÀM MỚI ACCESS TOKEN (REFRESH TOKEN)
        // ==========================================
        [HttpPost("refresh")]
        [AllowAnonymous]
        [EnableRateLimiting("AuthPolicy")]
        public async Task<IActionResult> Refresh([FromBody] RefreshTokenRequest? model = null)
        {
            var rawRefreshToken = Request.Cookies["refresh_token"];
            if (string.IsNullOrWhiteSpace(rawRefreshToken))
            {
                rawRefreshToken = model?.RefreshToken;
            }

            if (string.IsNullOrWhiteSpace(rawRefreshToken))
            {
                return Unauthorized(new { message = "Thiếu Refresh Token." });
            }

            var tokenHash = HashToken(rawRefreshToken);
            var storedToken = await _context.RefreshTokens
                .Include(r => r.SinhVien)
                .FirstOrDefaultAsync(r => r.TokenHash == tokenHash);

            if (storedToken == null || storedToken.RevokedAt != null || storedToken.ExpiresAt <= DateTime.UtcNow)
            {
                ClearAuthCookies();
                return Unauthorized(new { message = "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại." });
            }

            // Thu hồi token cũ (Token Rotation) và cấp cặp token mới
            storedToken.RevokedAt = DateTime.UtcNow;
            var (newAccessToken, newRefreshToken) = await IssueTokensAsync(storedToken.SinhVien);

            return Ok(new
            {
                Message = "Làm mới phiên thành công!",
                Token = newAccessToken,
                RefreshToken = newRefreshToken
            });
        }

        // ==========================================
        // 7. ĐĂNG XUẤT & THU HỒI REFRESH TOKEN
        // ==========================================
        [HttpPost("logout")]
        [AllowAnonymous]
        public async Task<IActionResult> Logout([FromBody] RefreshTokenRequest? model = null)
        {
            var rawRefreshToken = Request.Cookies["refresh_token"] ?? model?.RefreshToken;
            if (!string.IsNullOrWhiteSpace(rawRefreshToken))
            {
                var tokenHash = HashToken(rawRefreshToken);
                var storedToken = await _context.RefreshTokens
                    .FirstOrDefaultAsync(r => r.TokenHash == tokenHash && r.RevokedAt == null);

                if (storedToken != null)
                {
                    storedToken.RevokedAt = DateTime.UtcNow;
                    await _context.SaveChangesAsync();
                }
            }

            ClearAuthCookies();
            return Ok(new { message = "Đăng xuất thành công." });
        }

        private async Task<(string accessToken, string refreshToken)> IssueTokensAsync(SinhVien user)
        {
            var accessToken = GenerateJwtToken(user);
            var refreshToken = Convert.ToBase64String(RandomNumberGenerator.GetBytes(64));

            _context.RefreshTokens.Add(new RefreshToken
            {
                SinhVienId = user.Id,
                TokenHash = HashToken(refreshToken),
                ExpiresAt = DateTime.UtcNow.AddDays(14),
                CreatedAt = DateTime.UtcNow
            });
            await _context.SaveChangesAsync();

            SetAuthCookies(accessToken, refreshToken);
            return (accessToken, refreshToken);
        }

        private void SetAuthCookies(string accessToken, string refreshToken)
        {
            var isProd = !_env.IsDevelopment();

            Response.Cookies.Append("access_token", accessToken, new CookieOptions
            {
                HttpOnly = true,
                Secure = isProd,
                SameSite = SameSiteMode.Lax,
                Path = "/",
                Expires = DateTimeOffset.UtcNow.AddMinutes(30)
            });

            Response.Cookies.Append("refresh_token", refreshToken, new CookieOptions
            {
                HttpOnly = true,
                Secure = isProd,
                SameSite = SameSiteMode.Lax,
                Path = "/api",
                Expires = DateTimeOffset.UtcNow.AddDays(14)
            });
        }

        private void ClearAuthCookies()
        {
            var isProd = !_env.IsDevelopment();
            Response.Cookies.Delete("access_token", new CookieOptions { HttpOnly = true, Secure = isProd, SameSite = SameSiteMode.Lax, Path = "/" });
            Response.Cookies.Delete("refresh_token", new CookieOptions { HttpOnly = true, Secure = isProd, SameSite = SameSiteMode.Lax, Path = "/api" });
        }

        private static string HashToken(string token)
        {
            var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(token));
            return Convert.ToHexString(bytes);
        }

        public class RefreshTokenRequest
        {
            public string? RefreshToken { get; set; }
        }

    }
}
