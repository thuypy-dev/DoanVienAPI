import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

// load file .env nếu có
try {
  if (typeof process.loadEnvFile === 'function') {
    process.loadEnvFile();
  }
} catch {
  // bỏ qua nếu file .env chưa tồn tại
}

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Đang khởi tạo & cập nhật dữ liệu mẫu nghiệp vụ Đoàn viên...');

  // lấy thông tin cấu hình tài khoản và mật khẩu từ file .env
  const adminMSSV = process.env.ADMIN_MSSV || 'admin';
  const adminName = process.env.NAME_ADMIN || 'Quản Trị Viên Hệ Thống';
  const adminEmail = process.env.EMAIL_ADMIN || 'admin@qldoanvien.id.vn';
  const adminPassword = process.env.PASSWORD_ADMIN || '123456';
  const memberPassword = process.env.DEFAULT_MEMBER_PASSWORD || process.env.PASSWORD_DEFAULT || '123456';

  // Mã hóa mật khẩu bằng thuật toán BCrypt
  const adminPasswordHash = bcrypt.hashSync(adminPassword, 11);
  const memberPasswordHash = bcrypt.hashSync(memberPassword, 11);

  console.log('🔑 Đã nạp cấu hình tài khoản & mật khẩu từ .env');

  // 1. Danh sách đoàn viên mẫu
  const defaultStudents = [
    {
      MSSV: adminMSSV,
      HoTen: adminName,
      Lop: 'BCH Đoàn Trường',
      Khoa: 'Đoàn Thanh Niên',
      Email: adminEmail,
      DiemRenLuyenTichLuy: 100,
      Password: adminPasswordHash,
      ChucVuDoan: 'BiThu',
      TrangThaiDoan: 'ChinhThuc',
      LaDoanVienUuTu: true,
      NgayVaoDoan: new Date('2018-03-26'),
      NoiVaoDoan: 'Đoàn trường ĐH CNTT & TT',
      SoDoanVien: 'BCH-ADMIN-01',
    },
    {
      MSSV: '2280603134',
      HoTen: 'Trần Minh Khang',
      Lop: '22DTHC1',
      Khoa: 'CNTT',
      Email: 'minhkhang.tran@gmail.com',
      DiemRenLuyenTichLuy: 90,
      Password: memberPasswordHash,
      ChucVuDoan: 'BiThu',
      TrangThaiDoan: 'ChinhThuc',
      LaDoanVienUuTu: true,
      NgayVaoDoan: new Date('2021-03-26'),
      NoiVaoDoan: 'Đoàn trường THPT Gia Định',
      SoDoanVien: 'DV-2280603134',
    },
    {
      MSSV: '2280602454',
      HoTen: 'Lê Hoàng Yến Nhi',
      Lop: '21DTHC1',
      Khoa: 'CNTT',
      Email: 'yennhi.le@gmail.com',
      DiemRenLuyenTichLuy: 95,
      Password: memberPasswordHash,
      ChucVuDoan: 'PhoBiThu',
      TrangThaiDoan: 'ChinhThuc',
      LaDoanVienUuTu: true,
      NgayVaoDoan: new Date('2020-03-26'),
      NoiVaoDoan: 'Đoàn trường THPT Nguyễn Thị Minh Khai',
      SoDoanVien: 'DV-2280602454',
    },
    {
      MSSV: '2280608853',
      HoTen: 'Nguyễn Gia Bảo',
      Lop: '21DBH02',
      Khoa: 'QTKD',
      Email: 'giabao.nguyen@gmail.com',
      DiemRenLuyenTichLuy: 85,
      Password: memberPasswordHash,
      ChucVuDoan: 'ThuQuy',
      TrangThaiDoan: 'ChinhThuc',
      LaDoanVienUuTu: true,
      NgayVaoDoan: new Date('2021-10-20'),
      NoiVaoDoan: 'Đoàn trường THPT Lê Hồng Phong',
      SoDoanVien: 'DV-2280608853',
    },
    {
      MSSV: '2280604667',
      HoTen: 'Võ Quốc Huy',
      Lop: '22DTHC2',
      Khoa: 'QTKD',
      Email: 'quochuy.vo@gmail.com',
      DiemRenLuyenTichLuy: 75,
      Password: memberPasswordHash,
      ChucVuDoan: 'CanBoPhongTrao',
      TrangThaiDoan: 'ChinhThuc',
      LaDoanVienUuTu: false,
      NgayVaoDoan: new Date('2021-05-19'),
      NoiVaoDoan: 'Đoàn trường THPT Bùi Thị Xuân',
      SoDoanVien: 'DV-2280604667',
    },
    {
      MSSV: '2280604665',
      HoTen: 'Đỗ Thanh Thảo',
      Lop: '22DTHC2',
      Khoa: 'QTKD',
      Email: 'thanhthao.do@gmail.com',
      DiemRenLuyenTichLuy: 90,
      Password: memberPasswordHash,
      ChucVuDoan: 'CanBoVanPhong',
      TrangThaiDoan: 'ChinhThuc',
      LaDoanVienUuTu: true,
      NgayVaoDoan: new Date('2021-03-26'),
      NoiVaoDoan: 'Đoàn trường THPT Hùng Vương',
      SoDoanVien: 'DV-2280604665',
    },
    {
      MSSV: '2280603135',
      HoTen: 'Phạm Trúc Mai',
      Lop: '22DTHC1',
      Khoa: 'CNTT',
      Email: 'trucmai.pham@gmail.com',
      DiemRenLuyenTichLuy: 85,
      Password: memberPasswordHash,
      ChucVuDoan: 'UyVienBCH',
      TrangThaiDoan: 'ChinhThuc',
      LaDoanVienUuTu: true,
      NgayVaoDoan: new Date('2021-03-26'),
      NoiVaoDoan: 'Đoàn trường THPT Trần Phú',
      SoDoanVien: 'DV-2280603135',
    },
    {
      MSSV: '2280602257',
      HoTen: 'Đặng Thùy Dương',
      Lop: '21DTHC2',
      Khoa: 'KTQT',
      Email: 'thuyduong.dang@gmail.com',
      DiemRenLuyenTichLuy: 80,
      Password: memberPasswordHash,
      ChucVuDoan: 'DoanVien',
      TrangThaiDoan: 'ChinhThuc',
      LaDoanVienUuTu: false,
      NgayVaoDoan: new Date('2021-03-26'),
      NoiVaoDoan: 'Đoàn trường THPT Marie Curie',
      SoDoanVien: 'DV-2280602257',
    },
    {
      MSSV: '2280602445',
      HoTen: 'Bùi Anh Tuấn',
      Lop: '21DTHC1',
      Khoa: 'CNTT',
      Email: 'anhtuan.bui@gmail.com',
      DiemRenLuyenTichLuy: 65,
      Password: memberPasswordHash,
      ChucVuDoan: 'DoanVien',
      TrangThaiDoan: 'ChinhThuc',
      LaDoanVienUuTu: false,
      NgayVaoDoan: new Date('2022-03-26'),
      NoiVaoDoan: 'Đoàn trường THPT Mạc Đĩnh Chi',
      SoDoanVien: 'DV-2280602445',
    },
    {
      MSSV: '2380609124',
      HoTen: 'Hoàng Nhật Minh',
      Lop: '23DTHC3',
      Khoa: 'CNTT',
      Email: 'nhatminh.hoang@gmail.com',
      DiemRenLuyenTichLuy: 80,
      Password: memberPasswordHash,
      ChucVuDoan: 'DoanVien',
      TrangThaiDoan: 'ChinhThuc',
      LaDoanVienUuTu: false,
      NgayVaoDoan: new Date('2022-05-19'),
      NoiVaoDoan: 'Đoàn trường THPT Nguyễn Hữu Huân',
      SoDoanVien: 'DV-2380609124',
    },
  ];

  for (const sv of defaultStudents) {
    const updated = await prisma.sinhViens.upsert({
      where: { MSSV: sv.MSSV },
      update: {
        HoTen: sv.HoTen,
        Lop: sv.Lop,
        Khoa: sv.Khoa,
        Email: sv.Email,
        Password: sv.Password,
        DiemRenLuyenTichLuy: sv.DiemRenLuyenTichLuy,
        ChucVuDoan: sv.ChucVuDoan,
        TrangThaiDoan: sv.TrangThaiDoan,
        LaDoanVienUuTu: sv.LaDoanVienUuTu,
        NgayVaoDoan: sv.NgayVaoDoan,
        NoiVaoDoan: sv.NoiVaoDoan,
        SoDoanVien: sv.SoDoanVien,
      },
      create: sv,
    });
    console.log(`+ Cập nhật đoàn viên: ${sv.HoTen} (${sv.ChucVuDoan}) - MSSV: ${sv.MSSV}`);

    //  tạo sổ đoàn (1-1)
    await prisma.soDoans.upsert({
      where: { SinhVienId: updated.Id },
      update: {},
      create: {
        SinhVienId: updated.Id,
        TrangThaiSoDoan: 'DaNop',
        NgayNop: new Date('2022-10-15'),
        ViTriLuuTru: `Tủ A - Ngăn Khoa ${sv.Khoa}`,
        GiayGioiThieuHe: true,
      },
    });

    // tạo đoàn phí HK1 & HK2 2025-2026
    const dpCount = await prisma.doanPhis.count({ where: { SinhVienId: updated.Id } });
    if (dpCount === 0) {
      await prisma.doanPhis.createMany({
        data: [
          {
            SinhVienId: updated.Id,
            HocKy: 'HK1',
            NamHoc: '2025-2026',
            SoTien: 24000,
            TrangThai: 'DaNop',
            NgayNop: new Date('2025-10-01'),
            NguoiThu: 'Bí thư Chi đoàn',
          },
          {
            SinhVienId: updated.Id,
            HocKy: 'HK2',
            NamHoc: '2025-2026',
            SoTien: 24000,
            TrangThai: 'ChuaNop',
            NgayNop: null,
            NguoiThu: null,
          },
        ],
      });
    }

    //  tạo xếp loại đoàn viên
    await prisma.xepLoaiDoanViens.upsert({
      where: {
        SinhVienId_NamHoc: {
          SinhVienId: updated.Id,
          NamHoc: '2024-2025',
        },
      },
      update: {},
      create: {
        SinhVienId: updated.Id,
        NamHoc: '2024-2025',
        XepLoai: sv.LaDoanVienUuTu ? 'XuatSac' : 'Kha',
        TuDanhGia: 'Hoàn thành tốt nhiệm vụ đoàn viên',
        ChiDoanDanhGia: 'Tích cực tham gia phong trào chi đoàn',
        DoanKhoaDuyet: true,
      },
    });
  }

  // 2. Tạo & cập nhật hoạt động phân loại theo Tiêu chí (thời gian động theo ngày hiện tại)
  const now = new Date();
  const addDays = (days, hour = 8, minute = 0) => {
    const d = new Date(now);
    d.setDate(d.getDate() + days);
    d.setHours(hour, minute, 0, 0);
    return d;
  };

  const defaultActivities = [
    {
      TenHoatDong: 'Hội thảo Kỹ năng mềm 4.0',
      MoTa: 'Trang bị kỹ năng giao tiếp và làm việc nhóm trong kỷ nguyên số.',
      ThoiGianBatDau: addDays(0, 8, 0),
      ThoiGianKetThuc: addDays(14, 17, 0),
      DiaDiem: 'Hội trường B',
      DiemCong: 40,
      TrangThai: 'DangDienRa',
      ImageUrl: '/uploads/activities/c1d09ff7-76e4-4e64-b8fa-b39b29e1dc64_kynangmem.jpg',
      LoaiHoatDong: 'HocThuat',
      SoLuongGioiHan: 150,
    },
    {
      TenHoatDong: 'Ngày Chủ Nhật Xanh',
      MoTa: 'Ra quân dọn dẹp vệ sinh khuôn viên trường và trồng cây xanh.',
      ThoiGianBatDau: addDays(-20, 7, 0),
      ThoiGianKetThuc: addDays(-20, 11, 0),
      DiaDiem: 'Sân trường',
      DiemCong: 40,
      TrangThai: 'DaKetThuc',
      ImageUrl: '/uploads/activities/8c72240a-8973-432c-99e6-203c14f589c4_hoatdongxahoi.jpg',
      LoaiHoatDong: 'TinhNguyen',
      SoLuongGioiHan: 200,
    },
    {
      TenHoatDong: 'Giải Bóng đá Sinh viên 2026',
      MoTa: 'Giải thể thao truyền thống chào mừng ngày thành lập Đoàn 26/3.',
      ThoiGianBatDau: addDays(-10, 8, 0),
      ThoiGianKetThuc: addDays(-5, 17, 0),
      DiaDiem: 'Sân bóng đá KTX',
      DiemCong: 40,
      TrangThai: 'DaKetThuc',
      ImageUrl: '/uploads/activities/d06a756e-7a53-43a8-9576-ac38bf15660a_bongda.jpg',
      LoaiHoatDong: 'VanTheMy',
      SoLuongGioiHan: 64,
    },
    {
      TenHoatDong: 'Tham quan Bảo tàng Hồ Chí Minh',
      MoTa: 'Hành trình về nguồn tìm hiểu lịch sử truyền thống cách mạng.',
      ThoiGianBatDau: addDays(5, 8, 0),
      ThoiGianKetThuc: addDays(5, 16, 0),
      DiaDiem: 'Bến Nhà Rồng',
      DiemCong: 60,
      TrangThai: 'SapDienRa',
      ImageUrl: '/uploads/activities/db9f1c2b-0789-482e-b35c-2e48c570a6b6_baotang.jpg',
      LoaiHoatDong: 'ChinhTriTuTuong',
      SoLuongGioiHan: 100,
    },
    {
      TenHoatDong: 'Giải Cầu Lông Thanh Niên 2026',
      MoTa: 'Giao lưu thể thao rèn luyện sức khỏe đoàn viên thanh niên.',
      ThoiGianBatDau: addDays(12, 8, 0),
      ThoiGianKetThuc: addDays(12, 17, 0),
      DiaDiem: 'Nhà thi đấu',
      DiemCong: 20,
      TrangThai: 'SapDienRa',
      ImageUrl: '',
      LoaiHoatDong: 'VanTheMy',
      SoLuongGioiHan: 50,
    },
  ];

  const seededActivities = [];
  for (const hd of defaultActivities) {
    const existing = await prisma.hoatDongs.findFirst({
      where: { TenHoatDong: hd.TenHoatDong },
    });
    if (!existing) {
      const created = await prisma.hoatDongs.create({ data: hd });
      seededActivities.push(created);
      console.log(`+ Đã thêm hoạt động: ${hd.TenHoatDong} (${hd.LoaiHoatDong})`);
    } else {
      const updatedHd = await prisma.hoatDongs.update({
        where: { Id: existing.Id },
        data: {
          ThoiGianBatDau: hd.ThoiGianBatDau,
          ThoiGianKetThuc: hd.ThoiGianKetThuc,
          TrangThai: hd.TrangThai,
          LoaiHoatDong: hd.LoaiHoatDong,
          SoLuongGioiHan: hd.SoLuongGioiHan,
          ...(!existing.ImageUrl && hd.ImageUrl ? { ImageUrl: hd.ImageUrl } : {}),
        },
      });
      seededActivities.push(updatedHd);
    }
  }

  // 2.5 Tạo dữ liệu Đăng ký Check-in & Chứng nhận điện tử mẫu
  const sampleMssvs = ['2280603134', '2280602454', '2280602257'];
  const sampleStudents = await prisma.sinhViens.findMany({
    where: { MSSV: { in: sampleMssvs } },
  });
  const targetHd = seededActivities.find((a) => a.TenHoatDong === 'Ngày Chủ Nhật Xanh') || seededActivities[0];
  if (targetHd) {
    for (const sv of sampleStudents) {
      const regExists = await prisma.dangKyHoatDongs.findFirst({
        where: { SinhVienId: sv.Id, HoatDongId: targetHd.Id },
      });
      const maCn = `CN-${new Date().getFullYear()}-HD${targetHd.Id}-${sv.MSSV}`;
      if (!regExists) {
        await prisma.dangKyHoatDongs.create({
          data: {
            SinhVienId: sv.Id,
            HoatDongId: targetHd.Id,
            NgayDangKy: addDays(-21, 9, 0),
            ThoiGianCheckIn: addDays(-20, 7, 30),
            TrangThai: 'DaThamGia',
            MaChungNhan: maCn,
          },
        });
      }

      const certExists = await prisma.chungNhans.findFirst({
        where: { SinhVienId: sv.Id, HoatDongId: targetHd.Id },
      });
      if (!certExists) {
        await prisma.chungNhans.create({
          data: {
            MaChungNhan: maCn,
            NgayCap: addDays(-20, 11, 0),
            SinhVienId: sv.Id,
            HoatDongId: targetHd.Id,
          },
        });
        console.log(`+ Đã cấp chứng nhận mẫu: ${maCn}`);
      }
    }
  }

  // 3. Tạo tin nhắn Chat chào mừng
  const chatCount = await prisma.chatMessages.count();
  if (chatCount === 0) {
    await prisma.chatMessages.create({
      data: {
        User: 'Admin',
        Message: 'Chào mừng các bạn đoàn viên đến với hệ thống Quản lý Đoàn viên!',
        Timestamp: new Date(),
        IsRead: true,
      },
    });
    console.log('+ Đã thêm tin nhắn chào mừng');
  }

  console.log('✅ Khởi tạo và cập nhật dữ liệu mẫu nghiệp vụ Đoàn viên thành công!');
}

main()
  .catch((e) => {
    console.error('❌ Lỗi Seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
