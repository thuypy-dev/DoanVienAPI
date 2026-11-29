using System.Text.Json;
using DoanVienAPI.Data;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DoanVienAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
    public class SettingsController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IWebHostEnvironment _env;

        public SettingsController(AppDbContext context, IWebHostEnvironment env)
        {
            _context = context;
            _env = env;
        }

        public class SystemSettingsModel
        {
            public bool IsMaintenanceMode { get; set; } = false;
            public string MaintenanceMessage { get; set; } = "Hệ thống đang được bảo trì và nâng cấp định kỳ. Vui lòng quay lại sau ít phút.";
            public string MaintenanceEndTime { get; set; } = "";
            public string TenDonVi { get; set; } = "Ban Chấp Hành Đoàn Trường";
            public string NguoiKy { get; set; } = "Ban Thường Vụ Đoàn Trường";
            public string EmailLienHe { get; set; } = "doanthanhnien@university.edu.vn";
            public string Hotline { get; set; } = "0788829507";
            public string DiaChiVanPhong { get; set; } = "Văn phòng Đoàn Thanh niên - Tầng 1";
            public string NamHocHienTai { get; set; } = "2025-2026";
            public decimal MucDoanPhiMacDinh { get; set; } = 24000;
            public bool ChoPhepDangKyMoi { get; set; } = true;
        }

        private string GetSettingsFilePath()
        {
            var dir = Path.Combine(_env.ContentRootPath, "App_Data");
            if (!Directory.Exists(dir)) Directory.CreateDirectory(dir);
            return Path.Combine(dir, "system-settings.json");
        }

        private SystemSettingsModel LoadSettings()
        {
            var path = GetSettingsFilePath();
            if (!System.IO.File.Exists(path))
            {
                var defaults = new SystemSettingsModel();
                SaveSettings(defaults);
                return defaults;
            }

            try
            {
                var json = System.IO.File.ReadAllText(path);
                return JsonSerializer.Deserialize<SystemSettingsModel>(json, new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                }) ?? new SystemSettingsModel();
            }
            catch
            {
                return new SystemSettingsModel();
            }
        }

        private void SaveSettings(SystemSettingsModel model)
        {
            var path = GetSettingsFilePath();
            var json = JsonSerializer.Serialize(model, new JsonSerializerOptions { WriteIndented = true });
            System.IO.File.WriteAllText(path, json);
        }

        [HttpGet("public")]
        [AllowAnonymous]
        public IActionResult GetPublicSettings()
        {
            var settings = LoadSettings();
            return Ok(settings);
        }

        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAdminSettings()
        {
            var settings = LoadSettings();
            var dbConnected = await _context.Database.CanConnectAsync();
            var totalStudents = await _context.SinhViens.CountAsync();
            var totalActivities = await _context.HoatDongs.CountAsync();
            var totalChats = await _context.ChatMessages.CountAsync();

            return Ok(new
            {
                settings,
                systemInfo = new
                {
                    dbConnected,
                    totalStudents,
                    totalActivities,
                    totalChats,
                    serverTime = DateTime.Now
                }
            });
        }

        [HttpPut]
        [Authorize(Roles = "Admin")]
        public IActionResult UpdateSettings([FromBody] SystemSettingsModel model)
        {
            if (model == null) return BadRequest("Dữ liệu cấu hình không hợp lệ.");
            SaveSettings(model);
            return Ok(new
            {
                message = model.IsMaintenanceMode
                    ? "Đã bật chế độ bảo trì và lưu cấu hình hệ thống."
                    : "Đã lưu cấu hình hệ thống thành công.",
                settings = model
            });
        }

        [HttpPost("clear-chat")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> ClearOldChats()
        {
            var count = await _context.ChatMessages.CountAsync();
            if (count > 0)
            {
                await _context.ChatMessages.ExecuteDeleteAsync();
            }
            return Ok(new { message = $"Đã dọn sạch {count} tin nhắn trong hệ thống.", deleted = count });
        }
    }
}
