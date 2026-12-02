using Microsoft.AspNetCore.Http;

namespace DoanVienAPI.Services
{
    /// <summary>
    /// Validates and saves uploaded image and Excel files safely.
    /// </summary>
    public static class FileUploadHelper
    {
        private static readonly string[] AllowedImageExtensions = { ".jpg", ".jpeg", ".png", ".webp" };
        private static readonly string[] AllowedExcelExtensions = { ".xlsx" };

        public const long MaxImageBytes = 5 * 1024 * 1024;  // 5 MB
        public const long MaxExcelBytes = 10 * 1024 * 1024; // 10 MB

        public static bool ValidateImage(IFormFile? file, out string? errorMessage)
        {
            return ValidateFile(file, AllowedImageExtensions, MaxImageBytes, "ảnh (.jpg, .jpeg, .png, .webp)", out errorMessage);
        }

        public static bool ValidateExcel(IFormFile? file, out string? errorMessage)
        {
            return ValidateFile(file, AllowedExcelExtensions, MaxExcelBytes, "Excel (.xlsx)", out errorMessage);
        }

        private static bool ValidateFile(
            IFormFile? file,
            string[] allowedExtensions,
            long maxBytes,
            string fileTypeLabel,
            out string? errorMessage)
        {
            if (file == null || file.Length == 0)
            {
                errorMessage = "Vui lòng chọn file.";
                return false;
            }

            var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
            if (string.IsNullOrEmpty(ext) || !allowedExtensions.Contains(ext))
            {
                errorMessage = $"Chỉ chấp nhận file {fileTypeLabel}.";
                return false;
            }

            if (file.Length > maxBytes)
            {
                var maxMb = maxBytes / (1024 * 1024);
                errorMessage = $"Dung lượng file tối đa {maxMb}MB.";
                return false;
            }

            errorMessage = null;
            return true;
        }

        /// <summary>
        /// Saves an already-validated file under wwwroot/uploads/{subFolder} using a GUID filename.
        /// </summary>
        public static async Task<string> SaveToUploadsAsync(IFormFile file, string webRootPath, string subFolder)
        {
            var uploadsFolder = Path.Combine(webRootPath, "uploads", subFolder);
            if (!Directory.Exists(uploadsFolder))
            {
                Directory.CreateDirectory(uploadsFolder);
            }

            var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
            var safeFileName = $"{Guid.NewGuid()}{ext}";
            var filePath = Path.Combine(uploadsFolder, safeFileName);

            using (var fileStream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(fileStream);
            }

            return $"/uploads/{subFolder}/{safeFileName}";
        }
    }
}
