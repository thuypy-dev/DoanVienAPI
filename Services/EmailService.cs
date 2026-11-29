using System.Net;
using System.Net.Mail;

namespace DoanVienAPI.Services
{
    public class EmailService : IEmailService
    {
        private readonly IConfiguration _configuration;
        private readonly ILogger<EmailService> _logger;

        public EmailService(IConfiguration configuration, ILogger<EmailService> logger)
        {
            _configuration = configuration;
            _logger = logger;
        }

        public async Task<bool> SendOtpEmailAsync(string toEmail, string studentName, string otpCode)
        {
            var host = _configuration["EmailSettings:Host"] 
                ?? Environment.GetEnvironmentVariable("SMTP_HOST") 
                ?? _configuration["SMTP_HOST"] 
                ?? "smtp.gmail.com";

            var portStr = _configuration["EmailSettings:Port"] 
                ?? Environment.GetEnvironmentVariable("SMTP_PORT") 
                ?? _configuration["SMTP_PORT"] 
                ?? "587";
            int.TryParse(portStr, out int port);

            var senderEmail = _configuration["EmailSettings:SenderEmail"] 
                ?? Environment.GetEnvironmentVariable("SMTP_EMAIL") 
                ?? _configuration["SMTP_EMAIL"]
                ?? Environment.GetEnvironmentVariable("SMTP_USER")
                ?? _configuration["SMTP_USER"];

            var senderPassword = _configuration["EmailSettings:SenderPassword"] 
                ?? Environment.GetEnvironmentVariable("SMTP_PASSWORD") 
                ?? _configuration["SMTP_PASSWORD"]
                ?? Environment.GetEnvironmentVariable("SMTP_PASS")
                ?? _configuration["SMTP_PASS"];

            var senderName = _configuration["EmailSettings:SenderName"] 
                ?? Environment.GetEnvironmentVariable("SMTP_FROM") 
                ?? _configuration["SMTP_FROM"] 
                ?? "Đoàn Thanh Niên";

            // Nếu chưa cấu hình thông tin SMTP (chế độ phát triển / dev mode)
            if (string.IsNullOrWhiteSpace(senderEmail) || string.IsNullOrWhiteSpace(senderPassword))
            {
                _logger.LogWarning("⚠️ [DEV MODE] Chưa cấu hình SMTP_EMAIL/SMTP_PASSWORD trong .env hoặc appsettings.json.");
                _logger.LogWarning("🔑 [MÃ OTP XÁC THỰC] Sinh viên: {Name} | Email: {Email} | MÃ OTP: >>> {Otp} <<< (Hạn 10 phút)", studentName, toEmail, otpCode);
                return true;
            }

            try
            {
                using var client = new SmtpClient(host, port)
                {
                    Credentials = new NetworkCredential(senderEmail, senderPassword),
                    EnableSsl = true
                };

                var fromAddress = new MailAddress(senderEmail, senderName);
                var toAddress = new MailAddress(toEmail, studentName);

                using var mailMessage = new MailMessage(fromAddress, toAddress)
                {
                    Subject = $"[{otpCode}] Mã xác thực đặt lại mật khẩu - Đoàn Thanh Niên",
                    IsBodyHtml = true,
                    Body = $@"
                    <div style=""font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 25px; border: 1px solid #e2e8f0; border-radius: 16px; background-color: #ffffff;"">
                        <div style=""text-align: center; margin-bottom: 20px;"">
                            <h2 style=""color: #1e40af; margin-bottom: 5px;"">ĐOÀN THANH NIÊN</h2>
                            <p style=""color: #64748b; font-size: 13px; margin-top: 0;"">Hệ Thống Quản Lý Đoàn Viên & Hoạt Động Rèn Luyện</p>
                        </div>
                        <div style=""background-color: #f8fafc; border-radius: 12px; padding: 20px; border-left: 4px solid #2563eb;"">
                            <p style=""font-size: 15px; color: #1e293b; margin-top: 0;"">Xin chào <strong>{studentName}</strong>,</p>
                            <p style=""font-size: 14px; color: #475569; line-height: 1.6;"">
                                Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản sinh viên liên kết với email này. Vui lòng sử dụng mã xác thực OTP dưới đây để hoàn tất:
                            </p>
                            <div style=""text-align: center; margin: 25px 0;"">
                                <span style=""display: inline-block; font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #1d4ed8; background-color: #eff6ff; padding: 12px 28px; border-radius: 12px; border: 2px dashed #93c5fd;"">
                                    {otpCode}
                                </span>
                            </div>
                            <p style=""font-size: 13px; color: #dc2626; font-weight: 500;"">
                                ⏳ Mã OTP này có hiệu lực trong vòng <strong>10 phút</strong>. Tuyệt đối không chia sẻ mã này cho bất kỳ ai.
                            </p>
                        </div>
                        <p style=""font-size: 12px; color: #94a3b8; text-align: center; margin-top: 25px;"">
                            Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email hoặc liên hệ Văn phòng Đoàn để bảo vệ tài khoản.<br>
                            © 2026 Đoàn Thanh Niên. All rights reserved.
                        </p>
                    </div>"
                };

                await client.SendMailAsync(mailMessage);
                _logger.LogInformation("✅ Đã gửi email chứa OTP thành công tới: {Email}", toEmail);
                return true;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "❌ Lỗi khi gửi email qua SMTP: {Message}", ex.Message);
                // Vẫn ghi log mã OTP để nhà phát triển có thể kiểm thử nếu SMTP lỗi mạng
                _logger.LogWarning("🔑 [FALLBACK] Mã OTP cho {Email} là: {Otp}", toEmail, otpCode);
                return true;
            }
        }
    }
}
