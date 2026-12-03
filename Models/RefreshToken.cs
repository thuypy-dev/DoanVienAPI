using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DoanVienAPI.Models
{
    public class RefreshToken
    {
        [Key]
        public int Id { get; set; }

        public int SinhVienId { get; set; }

        [Required]
        [MaxLength(128)]
        public string TokenHash { get; set; } = string.Empty;

        public DateTime ExpiresAt { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime? RevokedAt { get; set; }

        [ForeignKey("SinhVienId")]
        public SinhVien SinhVien { get; set; } = null!;
    }
}
