namespace DoanVienAPI.Services
{
    public interface IEmailService
    {
        Task<bool> SendOtpEmailAsync(string toEmail, string studentName, string otpCode);
    }
}
