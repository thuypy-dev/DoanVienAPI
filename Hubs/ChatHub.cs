using System.Security.Claims;
using DoanVienAPI.Data;
using DoanVienAPI.Models;
using DoanVienAPI.Services;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

namespace DoanVienAPI.Hubs
{
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme + "," + CookieAuthenticationDefaults.AuthenticationScheme)]
    public class ChatHub : Hub
    {
        private readonly AppDbContext _context;
        private readonly IAiBotService _aiBotService;
        private readonly ILogger<ChatHub> _logger;

        public ChatHub(AppDbContext context, IAiBotService aiBotService, ILogger<ChatHub> logger)
        {
            _context = context;
            _aiBotService = aiBotService;
            _logger = logger;
        }

        /// <summary>
        /// Tham gia vào một phòng chat cụ thể (vd: Room_MSSV hoặc Room_Bot)
        /// </summary>
        public async Task JoinRoom(string roomId)
        {
            if (!string.IsNullOrWhiteSpace(roomId))
            {
                await Groups.AddToGroupAsync(Context.ConnectionId, roomId);
                _logger.LogInformation("Connection {ConnectionId} đã tham gia phòng {RoomId}", Context.ConnectionId, roomId);
            }
        }

        /// <summary>
        /// Rời khỏi phòng chat
        /// </summary>
        public async Task LeaveRoom(string roomId)
        {
            if (!string.IsNullOrWhiteSpace(roomId))
            {
                await Groups.RemoveFromGroupAsync(Context.ConnectionId, roomId);
                _logger.LogInformation("Connection {ConnectionId} đã rời phòng {RoomId}", Context.ConnectionId, roomId);
            }
        }

        /// <summary>
        /// Gửi tin nhắn cơ bản (Tương thích 100% với Flutter và React cũ)
        /// </summary>
        public async Task SendMessage(string user, string message)
        {
            // Kiểm tra nếu nội dung bắt đầu bằng @bot hoặc /bot -> Chuyển sang luồng hỏi AI Bot
            if (message.Trim().StartsWith("@bot", StringComparison.OrdinalIgnoreCase) ||
                message.Trim().StartsWith("/bot", StringComparison.OrdinalIgnoreCase))
            {
                var cleanQuestion = message.Trim()
                    .Replace("@bot", "", StringComparison.OrdinalIgnoreCase)
                    .Replace("/bot", "", StringComparison.OrdinalIgnoreCase)
                    .Trim();

                await HandleBotMessage(user, cleanQuestion, roomId: null);
                return;
            }

            var senderType = IsAdminUser(user) ? "Admin" : "Student";

            var chatMsg = new ChatMessage
            {
                User = user,
                Message = message,
                Timestamp = DateTime.Now,
                IsRead = false,
                SenderType = senderType
            };

            _context.ChatMessages.Add(chatMsg);
            await _context.SaveChangesAsync();

            // Gửi realtime cho tất cả (tương thích app cũ)
            await Clients.All.SendAsync("ReceiveMessage", user, message, senderType, chatMsg.Timestamp);
            await Clients.All.SendAsync("UpdateBellCount");
        }

        /// <summary>
        /// Gửi tin nhắn theo phòng riêng (1-1 giữa SV và Admin, hoặc SV và Bot)
        /// </summary>
        public async Task SendMessageToRoom(string user, string message, string? roomId = null, string? receiver = null)
        {
            var targetRoom = string.IsNullOrWhiteSpace(roomId) ? (receiver != null ? $"room_{receiver}" : null) : roomId;

            var isAdmin = IsAdminUser(user);
            var isMentioningBot = message.Trim().StartsWith("@bot", StringComparison.OrdinalIgnoreCase);

            // Chỉ gọi AI Bot khi người gửi là Sinh viên trong phòng Bot, hoặc có tag @bot
            if (isMentioningBot ||
                (!isAdmin && (string.Equals(receiver, "BOT", StringComparison.OrdinalIgnoreCase) ||
                              targetRoom?.ToLower().Contains("bot") == true)))
            {
                var cleanQuestion = message
                    .Replace("@bot", "", StringComparison.OrdinalIgnoreCase)
                    .Trim();

                await HandleBotMessage(user, cleanQuestion, targetRoom);
                return;
            }

            var senderType = isAdmin ? "Admin" : "Student";

            var chatMsg = new ChatMessage
            {
                User = user,
                Message = message,
                Timestamp = DateTime.Now,
                IsRead = false,
                Receiver = receiver,
                RoomId = targetRoom,
                SenderType = senderType
            };

            _context.ChatMessages.Add(chatMsg);
            await _context.SaveChangesAsync();

            if (!string.IsNullOrWhiteSpace(targetRoom))
            {
                // Bắn tin trong phòng
                await Clients.Group(targetRoom).SendAsync("ReceiveMessage", user, message, senderType, chatMsg.Timestamp, targetRoom);
            }
            else
            {
                await Clients.All.SendAsync("ReceiveMessage", user, message, senderType, chatMsg.Timestamp);
            }

            // Cập nhật chuông và danh sách hội thoại cho cán bộ
            await Clients.All.SendAsync("UpdateBellCount");
            await Clients.All.SendAsync("ReceiveConversationUpdate", targetRoom ?? "", user, message, chatMsg.Timestamp);
        }

        /// <summary>
        /// Bắn trạng thái đang soạn tin nhắn (typing indicator)
        /// </summary>
        public async Task SendTyping(string roomId, string user, bool isTyping)
        {
            if (!string.IsNullOrWhiteSpace(roomId))
            {
                await Clients.Group(roomId).SendAsync("ReceiveTyping", user, isTyping);
            }
            else
            {
                await Clients.All.SendAsync("ReceiveTyping", user, isTyping);
            }
        }

        /// <summary>
        /// Xử lý sinh viên chat với AI Bot
        /// </summary>
        private async Task HandleBotMessage(string user, string question, string? roomId)
        {
            var userMsg = new ChatMessage
            {
                User = user,
                Message = question,
                Timestamp = DateTime.Now,
                IsRead = true,
                Receiver = "BOT",
                RoomId = roomId ?? $"bot_{user}",
                SenderType = "Student"
            };
            _context.ChatMessages.Add(userMsg);
            await _context.SaveChangesAsync();

            // 1. Phản hồi tin nhắn sinh viên vừa gửi
            if (!string.IsNullOrWhiteSpace(roomId))
            {
                await Clients.Group(roomId).SendAsync("ReceiveMessage", user, question, "Student", userMsg.Timestamp, roomId);
                await Clients.Group(roomId).SendAsync("ReceiveTyping", "Trợ lý ảo Đoàn", true);
            }
            else
            {
                await Clients.Caller.SendAsync("ReceiveMessage", user, question, "Student", userMsg.Timestamp);
                await Clients.Caller.SendAsync("ReceiveTyping", "Trợ lý ảo Đoàn", true);
            }

            // 2. Gọi AI Bot Service
            string botAnswer;
            try
            {
                botAnswer = await _aiBotService.GetAnswerAsync(question);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Lỗi khi xử lý trả lời từ AI Bot");
                botAnswer = "Xin lỗi bạn, hiện tại hệ thống Trợ lý ảo đang quá tải hoặc gặp sự cố kết nối. Bạn vui lòng thử lại sau giây lát hoặc liên hệ Văn phòng Đoàn nhé!";
            }

            // 3. Lưu câu trả lời của Bot vào DB
            var botMsg = new ChatMessage
            {
                User = "Trợ lý ảo Đoàn",
                Message = botAnswer,
                Timestamp = DateTime.Now,
                IsRead = true,
                Receiver = user,
                RoomId = roomId ?? $"bot_{user}",
                SenderType = "Bot"
            };
            _context.ChatMessages.Add(botMsg);
            await _context.SaveChangesAsync();

            // 4. Bắn kết quả về cho Client và tắt hiệu ứng gõ phím
            if (!string.IsNullOrWhiteSpace(roomId))
            {
                await Clients.Group(roomId).SendAsync("ReceiveTyping", "Trợ lý ảo Đoàn", false);
                await Clients.Group(roomId).SendAsync("ReceiveMessage", "Trợ lý ảo Đoàn", botAnswer, "Bot", botMsg.Timestamp, roomId);
            }
            else
            {
                await Clients.Caller.SendAsync("ReceiveTyping", "Trợ lý ảo Đoàn", false);
                await Clients.Caller.SendAsync("ReceiveMessage", "Trợ lý ảo Đoàn", botAnswer, "Bot", botMsg.Timestamp);
            }
        }

        private bool IsAdminUser(string user)
        {
            var roleClaim = Context.User?.FindFirst(ClaimTypes.Role)?.Value;
            if (roleClaim == "Admin") return true;

            var chucVu = Context.User?.FindFirst("ChucVuDoan")?.Value;
            if (!string.IsNullOrEmpty(chucVu) && chucVu != "DoanVien") return true;

            return user.Equals("admin", StringComparison.OrdinalIgnoreCase) ||
                   user.Equals("Quản Trị Viên", StringComparison.OrdinalIgnoreCase);
        }
    }
}
