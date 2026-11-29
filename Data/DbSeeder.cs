using DoanVienAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace DoanVienAPI.Data
{
    public static class DbSeeder
    {
        public static void SeedData(AppDbContext context, ILogger logger)
        {
            try
            {
                // Lấy mật khẩu từ biến môi trường .env (hoặc mặc định '123456')
                var adminPassword = Environment.GetEnvironmentVariable("PASSWORD_ADMIN") ?? "123456";
                var adminPasswordHash = BCrypt.Net.BCrypt.HashPassword(adminPassword);

                var memberPassword = Environment.GetEnvironmentVariable("DEFAULT_MEMBER_PASSWORD") ?? "123456";
                var defaultPasswordHash = BCrypt.Net.BCrypt.HashPassword(memberPassword);

                var adminMSSV = Environment.GetEnvironmentVariable("ADMIN_MSSV") ?? "admin";

                // 1. Khởi tạo tài khoản Quản trị viên (admin) nếu chưa tồn tại
                var admin = context.SinhViens.FirstOrDefault(s => s.MSSV.ToLower() == adminMSSV.ToLower());
                if (admin == null)
                {
                    logger.LogInformation("🌱 Đang khởi tạo tài khoản Quản trị viên hệ thống (MSSV: {AdminMSSV})...", adminMSSV);
                    admin = new SinhVien
                    {
                        MSSV = adminMSSV,
                        HoTen = Environment.GetEnvironmentVariable("NAME_ADMIN") ?? "Quản Trị Viên Hệ Thống",
                        Lop = "BCH Đoàn Trường",
                        Khoa = "Đoàn Thanh Niên",
                        Email = Environment.GetEnvironmentVariable("EMAIL_ADMIN") ?? "admin@qldoanvien.id.vn",
                        Password = adminPasswordHash,
                        ChucVuDoan = "BiThu",
                        TrangThaiDoan = "ChinhThuc",
                        LaDoanVienUuTu = true,
                        NgayVaoDoan = new DateTime(2018, 3, 26),
                        NoiVaoDoan = "Đoàn trường ĐH CNTT & TT",
                        SoDoanVien = "BCH-ADMIN-01",
                        DiemRenLuyenTichLuy = 100
                    };
                    context.SinhViens.Add(admin);
                    context.SaveChanges();
                }

                // 2. Khởi tạo danh sách cán bộ Đoàn và đoàn viên mẫu
                if (context.SinhViens.Count() <= 1)
                {
                    logger.LogInformation("🌱 Đang nạp danh sách đoàn viên mẫu đại diện các chức danh...");
                    var sampleStudents = new List<SinhVien>
                    {
                        new SinhVien
                        {
                            MSSV = "2280603134",
                            HoTen = "Trần Minh Khang",
                            Lop = "22DTHC1",
                            Khoa = "CNTT",
                            Email = "minhkhang.tran@gmail.com",
                            Password = defaultPasswordHash,
                            ChucVuDoan = "BiThu",
                            TrangThaiDoan = "ChinhThuc",
                            LaDoanVienUuTu = true,
                            NgayVaoDoan = new DateTime(2021, 3, 26),
                            NoiVaoDoan = "Đoàn trường THPT Gia Định",
                            SoDoanVien = "DV-2280603134",
                            DiemRenLuyenTichLuy = 90
                        },
                        new SinhVien
                        {
                            MSSV = "2280602454",
                            HoTen = "Lê Hoàng Yến Nhi",
                            Lop = "21DTHC1",
                            Khoa = "CNTT",
                            Email = "yennhi.le@gmail.com",
                            Password = defaultPasswordHash,
                            ChucVuDoan = "PhoBiThu",
                            TrangThaiDoan = "ChinhThuc",
                            LaDoanVienUuTu = true,
                            NgayVaoDoan = new DateTime(2020, 3, 26),
                            NoiVaoDoan = "Đoàn trường THPT Nguyễn Thị Minh Khai",
                            SoDoanVien = "DV-2280602454",
                            DiemRenLuyenTichLuy = 95
                        },
                        new SinhVien
                        {
                            MSSV = "2280608853",
                            HoTen = "Nguyễn Gia Bảo",
                            Lop = "21DBH02",
                            Khoa = "QTKD",
                            Email = "giabao.nguyen@gmail.com",
                            Password = defaultPasswordHash,
                            ChucVuDoan = "ThuQuy",
                            TrangThaiDoan = "ChinhThuc",
                            LaDoanVienUuTu = true,
                            NgayVaoDoan = new DateTime(2021, 10, 20),
                            NoiVaoDoan = "Đoàn trường THPT Lê Hồng Phong",
                            SoDoanVien = "DV-2280608853",
                            DiemRenLuyenTichLuy = 85
                        },
                        new SinhVien
                        {
                            MSSV = "2280604667",
                            HoTen = "Võ Quốc Huy",
                            Lop = "22DTHC2",
                            Khoa = "QTKD",
                            Email = "quochuy.vo@gmail.com",
                            Password = defaultPasswordHash,
                            ChucVuDoan = "CanBoPhongTrao",
                            TrangThaiDoan = "ChinhThuc",
                            LaDoanVienUuTu = false,
                            NgayVaoDoan = new DateTime(2021, 5, 19),
                            NoiVaoDoan = "Đoàn trường THPT Bùi Thị Xuân",
                            SoDoanVien = "DV-2280604667",
                            DiemRenLuyenTichLuy = 75
                        },
                        new SinhVien
                        {
                            MSSV = "2280604665",
                            HoTen = "Đỗ Thanh Thảo",
                            Lop = "22DTHC2",
                            Khoa = "QTKD",
                            Email = "thanhthao.do@gmail.com",
                            Password = defaultPasswordHash,
                            ChucVuDoan = "CanBoVanPhong",
                            TrangThaiDoan = "ChinhThuc",
                            LaDoanVienUuTu = true,
                            NgayVaoDoan = new DateTime(2021, 3, 26),
                            NoiVaoDoan = "Đoàn trường THPT Hùng Vương",
                            SoDoanVien = "DV-2280604665",
                            DiemRenLuyenTichLuy = 90
                        },
                        new SinhVien
                        {
                            MSSV = "2280603135",
                            HoTen = "Phạm Trúc Mai",
                            Lop = "22DTHC1",
                            Khoa = "CNTT",
                            Email = "trucmai.pham@gmail.com",
                            Password = defaultPasswordHash,
                            ChucVuDoan = "UyVienBCH",
                            TrangThaiDoan = "ChinhThuc",
                            LaDoanVienUuTu = true,
                            NgayVaoDoan = new DateTime(2021, 3, 26),
                            NoiVaoDoan = "Đoàn trường THPT Trần Phú",
                            SoDoanVien = "DV-2280603135",
                            DiemRenLuyenTichLuy = 85
                        },
                        new SinhVien
                        {
                            MSSV = "2280602257",
                            HoTen = "Đặng Thùy Dương",
                            Lop = "21DTHC2",
                            Khoa = "KTQT",
                            Email = "thuyduong.dang@gmail.com",
                            Password = defaultPasswordHash,
                            ChucVuDoan = "DoanVien",
                            TrangThaiDoan = "ChinhThuc",
                            LaDoanVienUuTu = false,
                            NgayVaoDoan = new DateTime(2021, 3, 26),
                            NoiVaoDoan = "Đoàn trường THPT Marie Curie",
                            SoDoanVien = "DV-2280602257",
                            DiemRenLuyenTichLuy = 80
                        },
                        new SinhVien
                        {
                            MSSV = "2280602445",
                            HoTen = "Bùi Anh Tuấn",
                            Lop = "21DTHC1",
                            Khoa = "CNTT",
                            Email = "anhtuan.bui@gmail.com",
                            Password = defaultPasswordHash,
                            ChucVuDoan = "DoanVien",
                            TrangThaiDoan = "ChinhThuc",
                            LaDoanVienUuTu = false,
                            NgayVaoDoan = new DateTime(2022, 3, 26),
                            NoiVaoDoan = "Đoàn trường THPT Mạc Đĩnh Chi",
                            SoDoanVien = "DV-2280602445",
                            DiemRenLuyenTichLuy = 65
                        },
                        new SinhVien
                        {
                            MSSV = "2380609124",
                            HoTen = "Hoàng Nhật Minh",
                            Lop = "23DTHC3",
                            Khoa = "CNTT",
                            Email = "nhatminh.hoang@gmail.com",
                            Password = defaultPasswordHash,
                            ChucVuDoan = "DoanVien",
                            TrangThaiDoan = "ChinhThuc",
                            LaDoanVienUuTu = false,
                            NgayVaoDoan = new DateTime(2022, 5, 19),
                            NoiVaoDoan = "Đoàn trường THPT Nguyễn Hữu Huân",
                            SoDoanVien = "DV-2380609124",
                            DiemRenLuyenTichLuy = 80
                        }
                    };

                    context.SinhViens.AddRange(sampleStudents);
                    context.SaveChanges();
                }

                // 3. Khởi tạo hoạt động phong trào mẫu nếu chưa có
                if (!context.HoatDongs.Any())
                {
                    logger.LogInformation("🌱 Đang nạp danh sách hoạt động phong trào mẫu...");
                    var activities = new List<HoatDong>
                    {
                        new HoatDong
                        {
                            TenHoatDong = "Hội thảo Kỹ năng mềm 4.0",
                            MoTa = "Trang bị kỹ năng giao tiếp và làm việc nhóm trong kỷ nguyên số.",
                            ThoiGianBatDau = DateTime.UtcNow.AddDays(2),
                            ThoiGianKetThuc = DateTime.UtcNow.AddDays(2).AddHours(4),
                            DiaDiem = "Hội trường B",
                            DiemCong = 40,
                            TrangThai = "SapDienRa",
                            LoaiHoatDong = "HocThuat",
                            SoLuongGioiHan = 150
                        },
                        new HoatDong
                        {
                            TenHoatDong = "Ngày Chủ Nhật Xanh",
                            MoTa = "Ra quân dọn dẹp vệ sinh khuôn viên trường và trồng cây xanh.",
                            ThoiGianBatDau = DateTime.UtcNow.AddDays(7),
                            ThoiGianKetThuc = DateTime.UtcNow.AddDays(7).AddHours(4),
                            DiaDiem = "Sân trường",
                            DiemCong = 40,
                            TrangThai = "SapDienRa",
                            LoaiHoatDong = "TinhNguyen",
                            SoLuongGioiHan = 200
                        },
                        new HoatDong
                        {
                            TenHoatDong = "Giải Cầu Lông Thanh Niên 2026",
                            MoTa = "Giao lưu thể thao rèn luyện sức khỏe đoàn viên thanh niên.",
                            ThoiGianBatDau = DateTime.UtcNow.AddDays(14),
                            ThoiGianKetThuc = DateTime.UtcNow.AddDays(14).AddHours(8),
                            DiaDiem = "Nhà thi đấu đa năng",
                            DiemCong = 20,
                            TrangThai = "SapDienRa",
                            LoaiHoatDong = "VanTheMy",
                            SoLuongGioiHan = 64
                        }
                    };
                    context.HoatDongs.AddRange(activities);
                    context.SaveChanges();
                }

                // 4. Khởi tạo tin nhắn chào mừng hệ thống nếu chưa có
                if (!context.ChatMessages.Any())
                {
                    context.ChatMessages.Add(new ChatMessage
                    {
                        User = "Admin",
                        Message = "Chào mừng các bạn đoàn viên đến với hệ thống Quản lý Đoàn viên!",
                        Timestamp = DateTime.Now,
                        IsRead = true,
                        SenderType = "Admin"
                    });
                    context.SaveChanges();
                }

                logger.LogInformation("✅ Nạp dữ liệu mẫu ban đầu hoàn tất!");
            }
            catch (Exception ex)
            {
                logger.LogError(ex, "Lỗi khi nạp dữ liệu mẫu: {Message}", ex.Message);
            }
        }
    }
}
