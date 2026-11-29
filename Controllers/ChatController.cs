using DoanVienAPI.Data;
using DoanVienAPI.Hubs;
using DoanVienAPI.Models;
using DoanVienAPI.Services;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace DoanVienAPI.Controllers
{
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme + "," + CookieAuthenticationDefaults.AuthenticationScheme)]
    public class ChatController : Controller
    {
        private readonly IHubContext<ChatHub> _hubContext;
        private readonly AppDbContext _context;
        private readonly IAiBotService _aiBotService;

        public ChatController(AppDbContext context, IHubContext<ChatHub> hubContext, IAiBotService aiBotService)
        {
            _hubContext = hubContext;
            _context = context;
            _aiBotService = aiBotService;
        }
        // 1. DÀNH CHO MVC RAZOR VIEW TRÊN CỔNG 5000
        [Authorize(AuthenticationSchemes = CookieAuthenticationDefaults.AuthenticationScheme, Roles = "Admin")]
        public async Task<IActionResult> Index()
        {
            var messages = await _context.ChatMessages
                .OrderBy(m => m.Timestamp)
                .Take(50)
                .ToListAsync();

            var unreadMessages = await _context.ChatMessages.Where(m => !m.IsRead).ToListAsync();
            if (unreadMessages.Any())
            {
                foreach (var msg in unreadMessages)
                {
                    msg.IsRead = true;
                }
                await _context.SaveChangesAsync();
            }

            ViewBag.TinNhanMoi = 0;
            return View(messages);
        }
        // 2. DÀNH CHO REST API (REACT WEB & ANDROID APP)

        // GET: /api/Chat/messages - Lấy lịch sử tin nhắn chung (hoặc theo filter)
        [HttpGet("/api/Chat/messages")]
        public async Task<IActionResult> GetMessages([FromQuery] string? roomId = null, [FromQuery] int limit = 50)
        {
            var query = _context.ChatMessages.AsQueryable();

            if (!string.IsNullOrWhiteSpace(roomId))
            {
                query = query.Where(m => m.RoomId == roomId);
            }

            var messages = await query
                .OrderByDescending(m => m.Timestamp)
                .Take(limit)
                .OrderBy(m => m.Timestamp)
                .ToListAsync();

            // Nếu người dùng là Admin, đánh dấu đã đọc
            var isAdmin = User.IsInRole("Admin") || User.FindFirst(ClaimTypes.Role)?.Value == "Admin";
            if (isAdmin && string.IsNullOrWhiteSpace(roomId))
            {
                var unread = await _context.ChatMessages.Where(m => !m.IsRead).ToListAsync();
                if (unread.Any())
                {
                    foreach (var m in unread) m.IsRead = true;
                    await _context.SaveChangesAsync();
                    await _hubContext.Clients.All.SendAsync("UpdateBellCount");
                }
            }

            return Ok(messages);
        }

        // GET: /api/Chat/conversations - Lấy danh sách các cuộc hội thoại cho Cán bộ / Admin
        [HttpGet("/api/Chat/conversations")]
        [Authorize]
        public async Task<IActionResult> GetConversations()
        {
            var isUserAdmin = User.IsInRole("Admin") || 
                              User.FindFirst(ClaimTypes.Role)?.Value == "Admin" ||
                              User.HasClaim(c => c.Type == "ChucVuDoan" && c.Value != "DoanVien") ||
                              User.FindFirst(ClaimTypes.Name)?.Value?.Equals("Quản Trị Viên", StringComparison.OrdinalIgnoreCase) == true;
            if (!isUserAdmin)
            {
                return Forbid();
            }

            // Lấy danh sách sinh viên để ánh xạ Lớp / Khoa / MSSV vào từng cuộc hội thoại
            var students = await _context.SinhViens
                .Select(s => new { s.MSSV, s.HoTen, s.Lop, s.Khoa })
                .ToListAsync();

            // Nhóm theo RoomId (hoặc User) để tạo danh sách inbox
            var rawConversations = await _context.ChatMessages
                .GroupBy(m => string.IsNullOrWhiteSpace(m.RoomId) ? m.User : m.RoomId)
                .Select(g => new
                {
                    RoomId = g.Key,
                    User = g.OrderByDescending(m => m.Timestamp).Select(m => m.User).FirstOrDefault() ?? g.Key,
                    StudentSender = g.Where(m => m.SenderType != "Admin" && m.SenderType != "Bot")
                                     .OrderByDescending(m => m.Timestamp)
                                     .Select(m => m.User)
                                     .FirstOrDefault(),
                    LastMessage = g.OrderByDescending(m => m.Timestamp).Select(m => m.Message).FirstOrDefault() ?? "",
                    LastTime = g.Max(m => m.Timestamp),
                    UnreadCount = g.Count(m => !m.IsRead && m.SenderType != "Admin" && m.SenderType != "Bot"),
                    Category = g.Key.ToLower().Contains("phongtrao") ? "phongtrao" :
                               g.Key.ToLower().Contains("doanphi") ? "doanphi" :
                               g.Key.ToLower().Contains("sodoan") ? "sodoan" :
                               g.Key.ToLower().Contains("bot") ? "bot" : "chung"
                })
                .OrderByDescending(c => c.LastTime)
                .ToListAsync();

            var conversations = rawConversations.Select(c =>
            {
                var roomTail = c.RoomId.Contains('_') ? c.RoomId.Split('_').Last() : c.RoomId;
                var matched = students.FirstOrDefault(s =>
                    s.MSSV.Equals(roomTail, StringComparison.OrdinalIgnoreCase) ||
                    (!string.IsNullOrWhiteSpace(c.StudentSender) && s.HoTen.Equals(c.StudentSender, StringComparison.OrdinalIgnoreCase)) ||
                    s.HoTen.Equals(c.User, StringComparison.OrdinalIgnoreCase)
                );

                return new
                {
                    c.RoomId,
                    User = matched != null && (c.User.Contains("Trợ lý") || c.User.Equals("Admin", StringComparison.OrdinalIgnoreCase))
                        ? matched.HoTen
                        : (c.StudentSender ?? c.User),
                    Mssv = matched?.MSSV ?? (roomTail != c.RoomId ? roomTail : ""),
                    Lop = !string.IsNullOrWhiteSpace(matched?.Lop) ? matched!.Lop : "Chưa phân lớp",
                    Khoa = matched?.Khoa ?? "",
                    c.LastMessage,
                    c.LastTime,
                    c.UnreadCount,
                    c.Category
                };
            });

            return Ok(conversations);
        }

        // POST: /api/Chat/mark-read - Đánh dấu tất cả tin nhắn đã đọc (hoặc theo phòng)
        [HttpPost("/api/Chat/mark-read")]
        public async Task<IActionResult> MarkRead([FromQuery] string? roomId = null)
        {
            var query = _context.ChatMessages.Where(m => !m.IsRead);
            if (!string.IsNullOrWhiteSpace(roomId))
            {
                query = query.Where(m => m.RoomId == roomId);
            }

            var unread = await query.ToListAsync();
            if (unread.Any())
            {
                foreach (var m in unread) m.IsRead = true;
                await _context.SaveChangesAsync();
                await _hubContext.Clients.All.SendAsync("UpdateBellCount");
            }
            return Ok(new { message = "Đã đánh dấu đã đọc" });
        }

        // GET: /api/Chat/unread-count
        [HttpGet("/api/Chat/unread-count")]
        [HttpGet("/Chat/GetUnreadCount")]
        [AllowAnonymous]
        public async Task<IActionResult> GetUnreadCount()
        {
            var count = await _context.ChatMessages.CountAsync(m => !m.IsRead && m.SenderType != "Admin" && m.SenderType != "Bot");
            return Ok(count);
        }

        // POST: /api/Chat/ask-bot - API hỏi đáp trực tiếp với AI Bot (REST API)
        [HttpPost("/api/Chat/ask-bot")]
        [AllowAnonymous]
        public async Task<IActionResult> AskBot([FromBody] AskBotRequest request)
        {
            if (string.IsNullOrWhiteSpace(request?.Question))
            {
                return BadRequest(new { message = "Vui lòng nhập câu hỏi." });
            }

            var answer = await _aiBotService.GetAnswerAsync(request.Question);

            return Ok(new
            {
                question = request.Question,
                answer = answer,
                timestamp = DateTime.Now
            });
        }
    }

    public class AskBotRequest
    {
        public string Question { get; set; } = string.Empty;
    }
}
