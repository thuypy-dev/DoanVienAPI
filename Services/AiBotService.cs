using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace DoanVienAPI.Services
{
    public interface IAiBotService
    {
        Task<string> GetAnswerAsync(string userQuestion);
    }

    public class AiBotService : IAiBotService
    {
        private readonly IConfiguration _configuration;
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly IWebHostEnvironment _env;
        private readonly ILogger<AiBotService> _logger;
        private string? _cachedKnowledgeBase;
        private DateTime _lastReadTime = DateTime.MinValue;

        public AiBotService(
            IConfiguration configuration,
            IHttpClientFactory httpClientFactory,
            IWebHostEnvironment env,
            ILogger<AiBotService> logger)
        {
            _configuration = configuration;
            _httpClientFactory = httpClientFactory;
            _env = env;
            _logger = logger;
        }

        private async Task<string> GetKnowledgeBaseAsync()
        {
            // Tự động load lại nếu quá 10 phút hoặc chưa load
            if (_cachedKnowledgeBase != null && (DateTime.Now - _lastReadTime).TotalMinutes < 10)
            {
                return _cachedKnowledgeBase;
            }

            try
            {
                var relativePath = _configuration["Gemini:KnowledgeBasePath"] ?? Path.Combine("Data", "Data_DoanVien.txt");
                var filePath = Path.Combine(_env.ContentRootPath, relativePath);

                if (!File.Exists(filePath))
                {
                    filePath = Path.Combine(_env.ContentRootPath, "Data", "doan_vien_knowledge.txt");
                }

                if (!File.Exists(filePath))
                {
                    // Fallback nếu file ở vị trí cũ
                    filePath = Path.Combine(_env.ContentRootPath, "Data", "data.txt");
                }

                if (File.Exists(filePath))
                {
                    _cachedKnowledgeBase = await File.ReadAllTextAsync(filePath, Encoding.UTF8);
                    _lastReadTime = DateTime.Now;
                    return _cachedKnowledgeBase;
                }
                else
                {
                    _logger.LogWarning("Không tìm thấy file cơ sở tri thức tại: {FilePath}", filePath);
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Lỗi khi đọc file cơ sở tri thức cho AI Bot");
            }

            return string.Empty;
        }

        public async Task<string> GetAnswerAsync(string userQuestion)
        {
            if (string.IsNullOrWhiteSpace(userQuestion))
            {
                return "Xin chào! Bạn có thắc mắc gì về công tác Đoàn, sổ đoàn, đoàn phí hay hoạt động phong trào không?";
            }

            var knowledgeBase = await GetKnowledgeBaseAsync();
            var apiKey = _configuration["Gemini:ApiKey"] ?? Environment.GetEnvironmentVariable("GEMINI_API_KEY");

            // 1. NẾU CÓ GEMINI API KEY -> GỌI GEMINI 1.5 FLASH (RAG)
            if (!string.IsNullOrWhiteSpace(apiKey))
            {
                try
                {
                    var geminiResponse = await CallGeminiApiAsync(userQuestion, knowledgeBase, apiKey);
                    if (!string.IsNullOrWhiteSpace(geminiResponse))
                    {
                        return geminiResponse;
                    }
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Lỗi khi gọi Gemini API, chuyển sang chế độ dự phòng cục bộ.");
                }
            }

            // 2. CHẾ ĐỘ DỰ PHÒNG (RULE-BASED / LOCAL SEARCH THEO DATA.TXT)
            return GetLocalKnowledgeAnswer(userQuestion, knowledgeBase);
        }

        private async Task<string?> CallGeminiApiAsync(string question, string knowledgeBase, string apiKey)
        {
            var client = _httpClientFactory.CreateClient();
            client.Timeout = TimeSpan.FromSeconds(15);

            var systemPrompt = $@"Bạn là 'Trợ lý ảo Đoàn thanh niên' của nhà trường.
Nhiệm vụ của bạn là giải đáp thắc mắc của sinh viên và đoàn viên một cách nhiệt tình, lịch sự, chuẩn xác, văn phong sư phạm và thân thiện.
BẠN HÃY DỰA VÀO DỮ LIỆU ĐOÀN THANH NIÊN DƯỚI ĐÂY ĐỂ TRẢ LỜI:
========================================
{knowledgeBase}
========================================

QUY TẮC BẮT BUỘC:
1. Trả lời trực tiếp vào trọng tâm câu hỏi của sinh viên, súc tích và dễ hiểu.
2. Nếu dữ liệu có đề cập (đoàn phí, sổ đoàn, điểm rèn luyện, xếp loại, thời gian/địa chỉ), hãy trả lời chính xác số liệu trong dữ liệu.
3. Nếu câu hỏi hoàn toàn không liên quan đến công tác Đoàn hoặc không có trong dữ liệu, hãy lịch sự thông báo và hướng dẫn sinh viên liên hệ Văn phòng Đoàn để được hỗ trợ cụ thể.";

            var model = _configuration["Gemini:Model"] ?? "gemini-3.5-flash-lite";
            var url = $"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={apiKey}";

            var requestBody = new
            {
                system_instruction = new
                {
                    parts = new[] { new { text = systemPrompt } }
                },
                contents = new[]
                {
                    new
                    {
                        role = "user",
                        parts = new[] { new { text = question } }
                    }
                },
                generationConfig = new
                {
                    temperature = 0.3,
                    maxOutputTokens = 800
                }
            };

            var jsonContent = new StringContent(JsonSerializer.Serialize(requestBody), Encoding.UTF8, "application/json");
            var response = await client.PostAsync(url, jsonContent);

            if (response.IsSuccessStatusCode)
            {
                var responseString = await response.Content.ReadAsStringAsync();
                using var doc = JsonDocument.Parse(responseString);
                var candidates = doc.RootElement.GetProperty("candidates");
                if (candidates.GetArrayLength() > 0)
                {
                    var text = candidates[0]
                        .GetProperty("content")
                        .GetProperty("parts")[0]
                        .GetProperty("text")
                        .GetString();
                    return text?.Trim();
                }
            }
            else
            {
                var errorText = await response.Content.ReadAsStringAsync();
                _logger.LogWarning("Gemini API returned status {StatusCode}: {Error}", response.StatusCode, errorText);
            }

            return null;
        }

        private string GetLocalKnowledgeAnswer(string question, string knowledgeBase)
        {
            var lower = question.ToLowerInvariant();

            if (lower.Contains("đoàn phí") || lower.Contains("nộp tiền") || lower.Contains("tiền đoàn") || lower.Contains("bao nhiêu tiền"))
            {
                return "Theo quy định, mức đóng đoàn phí là 2.000 VNĐ / tháng (24.000 VNĐ / năm học). Bạn có thể đóng trực tiếp cho Bí thư Chi đoàn hoặc thanh toán trực tuyến trên ứng dụng.";
            }

            if (lower.Contains("sổ đoàn") || lower.Contains("rút sổ") || lower.Contains("nộp sổ") || lower.Contains("mất sổ"))
            {
                if (lower.Contains("rút"))
                {
                    return "Thủ tục rút sổ đoàn khi tốt nghiệp: Bạn cần hoàn thành đủ đoàn phí, gửi phiếu yêu cầu rút sổ trên hệ thống và đến nhận trực tiếp tại Văn phòng Đoàn vào Thứ 3 & Thứ 5 hàng tuần.";
                }
                if (lower.Contains("mất"))
                {
                    return "Nếu bị mất sổ đoàn, bạn hãy viết bản tường trình mất sổ (có xác nhận của Bí thư Chi đoàn) và nộp tại Văn phòng Đoàn để được hướng dẫn xác minh và cấp lại sổ mới.";
                }
                return "Về sổ đoàn: Sinh viên năm nhất nộp sổ đoàn cho Chi đoàn hoặc VP Đoàn trong vòng 30 ngày từ ngày nhập học. Rút sổ đoàn giải quyết vào Thứ 3 & Thứ 5 hàng tuần.";
            }

            if (lower.Contains("rèn luyện") || lower.Contains("điểm") || lower.Contains("checkin") || lower.Contains("quét mã") || lower.Contains("khiếu nại"))
            {
                return "Về Điểm rèn luyện: Điểm sẽ được cập nhật tự động sau khi kết thúc sự kiện từ 24 - 48 giờ khi bạn đã quét mã Check-in. Nếu quá thời gian trên chưa có điểm, bạn hãy gửi phản ánh kèm ảnh minh chứng trong vòng 3 ngày.";
            }

            if (lower.Contains("xếp loại") || lower.Contains("xuất sắc") || lower.Contains("đánh giá") || lower.Contains("tiêu chuẩn"))
            {
                return "Tiêu chuẩn Đoàn viên Xuất sắc: Điểm rèn luyện từ 80 trở lên, tham gia tối thiểu 80% hoạt động phong trào, đóng đoàn phí đầy đủ và không vi phạm kỷ luật.";
            }

            if (lower.Contains("giờ") || lower.Contains("thời gian") || lower.Contains("địa chỉ") || lower.Contains("ở đâu") || lower.Contains("văn phòng"))
            {
                return "Văn phòng Đoàn Thanh niên làm việc từ Thứ 2 đến Thứ 6 (Sáng: 08h00 - 11h30, Chiều: 13h30 - 17h00) tại Tầng 1 Nhà Hiệu Bộ.";
            }

            return "Chào bạn! Tôi là Trợ lý ảo Đoàn thanh niên. Tôi có thể giải đáp cho bạn về: Đoàn phí, Sổ đoàn, Điểm rèn luyện, Tiêu chuẩn xếp loại và Lịch làm việc của Văn phòng Đoàn. Bạn cần hỗ trợ thông tin nào?";
        }
    }
}
