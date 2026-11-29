# Bản Đồ Dự Án — Hệ Thống Quản Lý Đoàn Viên

Tài liệu tổng hợp cấu trúc mã nguồn, các phân hệ nghiệp vụ, tuyến đường (routes) và cách vận hành toàn bộ hệ thống **Quản Lý Đoàn Viên**.

---

## 1. Tổng Quan Hệ Sinh Thái

| Thành phần | Công nghệ | Vị trí thư mục | Cổng mặc định |
| :--- | :--- | :--- | :---: |
| **Backend API & SignalR Hub** | ASP.NET Core 9, EF Core, EPPlus, QRCoder | `f:\Github\DoanVienAPI\` | `5000` |
| **Web Frontend (Admin & Portal)** | Next.js (App Router), React, TypeScript, Tailwind CSS | `f:\Github\DoanVienAPI\frontend\` | `3000` |
| **Cơ sở dữ liệu & Seed** | SQL Server (`QuanLyDoanVien`), Prisma Seed | `f:\Github\DoanVienAPI\prisma\` | `1433` |
| **Mobile App (Android/iOS)** | Flutter, Dart, SignalR, Mobile Scanner | `e:\Android App\quanlidoanvien\` | — |

```mermaid
graph LR
    Web["Web Frontend (Next.js :3000)"] -->|REST API + JWT| API["Backend ASP.NET Core (:5000)"]
    Web <-->|SignalR /chathub| API
    Mobile["Flutter App (quanlidoanvien)"] -->|REST API + JWT| API
    Mobile <-->|SignalR /chathub| API
    API -->|EF Core| DB[("SQL Server: QuanLyDoanVien")]
    Seed["prisma/seed.mjs"] -->|Prisma Client| DB
```

---

## 2. Bản Đồ Backend (`f:\Github\DoanVienAPI\`)

### 2.1. Controllers (`Controllers/`)
* `AuthController.cs` — Đăng nhập (JWT), Đăng ký tài khoản Đoàn viên, Google OAuth, Quên mật khẩu (OTP qua Email).
* `SinhVienController.cs` — Quản lý hồ sơ Đoàn viên (Chức vụ Đoàn, Số thẻ Đoàn, Ngày/Nơi vào Đoàn, Dân tộc, Tôn giáo, Quê quán), thông tin cá nhân `/me`, ảnh đại diện.
* `HoatDongController.cs` — Quản lý Hoạt động phong trào, phân loại (`TinhNguyen`, `HocThuat`, `VanTheMy`, `ChinhTriTuTuong`), tạo QR Check-in, đăng ký tham gia, xuất Excel danh sách từng hoạt động (`GET /api/HoatDong/{id}/export-excel`).
* `CheckInController.cs` — Điểm danh qua QR, cộng điểm rèn luyện tích lũy và tự động cấp Giấy chứng nhận (`ChungNhan`) khi hoàn tất.
* `DoanPhiController.cs` — Khởi tạo đợt thu Đoàn phí theo năm học/kỳ học, xác nhận thanh toán, xuất Excel, tra cứu cá nhân `/me`.
* `SoDoanController.cs` — Tiếp nhận, gán vị trí lưu kho Sổ đoàn, xử lý yêu cầu rút sổ hè / tốt nghiệp, giấy giới thiệu.
* `XepLoaiController.cs` — Bình bầu & phân loại Đoàn viên cuối năm (Tự đánh giá, Chi đoàn duyệt, Đoàn trường chuẩn y), xét Đoàn viên Ưu tú.
* `ChungNhanController.cs` — Cấp đơn lẻ, cấp hàng loạt, thu hồi, xuất Excel, tra cứu `/me` và xác thực công khai `GET /api/ChungNhan/verify/{maChungNhan}` (`AllowAnonymous`).
* `ChatController.cs` — Kênh hỗ trợ realtime, gom nhóm & lọc hội thoại theo **Lớp/Chi đoàn**, đếm tin chưa đọc, hỏi đáp Bot.
* `SettingsController.cs` — Cấu hình hệ thống (`App_Data/system-settings.json`), bật/tắt **Chế độ Bảo trì**, thông tin đơn vị & dọn dẹp dữ liệu chat.
* `AdminController.cs` & `AccountController.cs` — Thống kê dashboard và tài khoản MVC.

### 2.2. Models (`Models/`) & Dữ liệu (`Data/`, `Migrations/`, `prisma/`)
* **Models chính:** `SinhVien.cs`, `HoatDong.cs`, `DangKyHoatDong.cs`, `DoanPhi.cs`, `SoDoan.cs`, `XepLoaiDoanVien.cs`, `ChungNhan.cs`, `ChatMessage.cs`, `PasswordResetOtp.cs`.
* **DTO / Request Models:** `AuthModels.cs`, `LoginModel.cs`, `RegisterModel.cs`, `SendMessageModel.cs`.
* **EF Core & Seed:** `Data/AppDbContext.cs`, `Data/DbSeeder.cs`, `Migrations/`, `prisma/schema.prisma`, `prisma/seed.mjs`.
* **Realtime & Email:** `Hubs/ChatHub.cs`, `Services/EmailService.cs`, `Services/AiBotService.cs`.

---

## 3. Bản Đồ Frontend Web (`f:\Github\DoanVienAPI\frontend\src\`)

### 3.1. Các Trang & Đường Dẫn (`app/`)

#### Khu vực Công khai & Xác thực (Không bắt buộc đăng nhập)
| Đường dẫn | File | Chức năng |
| :--- | :--- | :--- |
| `/` | `app/page.tsx` | Trang chủ cổng thông tin, bảng tin hệ thống, tối đa 6 hoạt động sắp/đang diễn ra |
| `/hoat-dong` | `app/hoat-dong/page.tsx` | Danh sách hoạt động đầy đủ có lọc theo Lĩnh vực, Trạng thái & Tìm kiếm |
| `/hoat-dong/[id]` | `app/hoat-dong/[id]/page.tsx` | Chi tiết hoạt động công khai, tiến độ suất đăng ký, phóng to QR, chia sẻ link |
| `/quy-trinh` | `app/quy-trinh/page.tsx` | Quy trình 3 bước tham gia, bảng quy đổi điểm rèn luyện & nghiệp vụ Đoàn |
| `/verify` | `app/verify/page.tsx` | Cổng tra cứu Giấy chứng nhận điện tử bằng mã |
| `/verify/[code]` | `app/verify/[code]/page.tsx` | Kết quả xác thực tính hợp lệ của Giấy chứng nhận |
| `/login` | `app/login/page.tsx` | Đăng nhập (MSSV / Cán bộ Đoàn / Google OAuth) |
| `/register` | `app/register/page.tsx` | Đăng ký tài khoản Đoàn viên mới |
| `/forgot-password` | `app/forgot-password/page.tsx` | Khôi phục mật khẩu bằng mã OTP gửi qua Email |

#### Khu vực Quản trị Admin (`/admin/*` — Yêu cầu quyền Admin/Cán bộ, có Sidebar thu gọn)
| Đường dẫn | File | Chức năng |
| :--- | :--- | :--- |
| `/admin` | `app/admin/page.tsx` | Dashboard tổng quan thống kê & danh sách hoạt động gần đây |
| `/admin/hoat-dong` | `app/admin/hoat-dong/page.tsx` | Quản lý tạo/sửa/xóa hoạt động, tạo mã QR |
| `/admin/hoat-dong/[id]` | `app/admin/hoat-dong/[id]/page.tsx` | Chi tiết hoạt động Admin, danh sách sinh viên, check-in, xuất Excel, cấp chứng nhận |
| `/admin/sinh-vien` | `app/admin/sinh-vien/page.tsx` | Quản lý hồ sơ Đoàn viên & xem Thẻ Đoàn điện tử |
| `/admin/doan-phi` | `app/admin/doan-phi/page.tsx` | Quản lý thu Đoàn phí, tạo đợt thu hàng loạt, xuất Excel |
| `/admin/so-doan` | `app/admin/so-doan/page.tsx` | Quản lý tiếp nhận, vị trí lưu kho & duyệt rút Sổ đoàn |
| `/admin/xep-loai` | `app/admin/xep-loai/page.tsx` | Bình bầu xếp loại cuối năm & duyệt Đoàn viên Ưu tú |
| `/admin/chung-nhan` | `app/admin/chung-nhan/page.tsx` | Cấp Giấy chứng nhận đơn lẻ/hàng loạt, xem mẫu in A4 & xuất Excel |
| `/admin/settings` | `app/admin/settings/page.tsx` | Cài đặt hệ thống, Bật/Tắt chế độ bảo trì, thông tin đơn vị, dọn lịch sử chat |

#### Khu vực Cổng Đoàn viên (`/portal/*` & `/chat` — Yêu cầu đăng nhập)
| Đường dẫn | File | Chức năng |
| :--- | :--- | :--- |
| `/portal` | `app/portal/page.tsx` | Danh sách hoạt động mở đăng ký cho sinh viên |
| `/portal/lich-su` | `app/portal/lich-su/page.tsx` | Lịch sử tham gia & điểm danh hoạt động |
| `/portal/doan-phi` | `app/portal/doan-phi/page.tsx` | Theo dõi Đoàn phí các kỳ, mã VietQR & biên lai điện tử |
| `/portal/so-doan` | `app/portal/so-doan/page.tsx` | Theo dõi vị trí Sổ đoàn & gửi yêu cầu rút sổ |
| `/portal/xep-loai` | `app/portal/xep-loai/page.tsx` | Tự đánh giá xếp loại Đoàn viên cuối năm |
| `/portal/chung-nhan` | `app/portal/chung-nhan/page.tsx` | Thư viện Giấy chứng nhận điện tử cá nhân & in PDF |
| `/portal/profile` | `app/portal/profile/page.tsx` | Hồ sơ cá nhân & Thẻ Đoàn viên điện tử |
| `/chat` | `app/chat/page.tsx` | Kênh hỗ trợ trực tuyến SignalR (Admin có lọc theo Lớp & thông báo tin mới) |

### 3.2. Kiến trúc Components, API & Context (`frontend/src/`)
* **Layout (`components/layout/`):** `MainLayout.tsx`, `Sidebar.tsx`, `Navbar.tsx`, `PublicLayout.tsx`, `PublicHeader.tsx`, `PublicFooter.tsx`, `PublicSidebar.tsx`.
* **Common (`components/common/`):** `BrandMark.tsx`, `ProtectedRoute.tsx`, `MaintenanceGuard.tsx`.
* **Features (`components/features/`):** `HoatDongManager.tsx`, `SinhVienManager.tsx`, `DoanPhiManager.tsx`, `SoDoanManager.tsx`, `XepLoaiManager.tsx`, `ChungNhanManager.tsx`, `SettingsManager.tsx`, `StudentPortal.tsx`, `StudentHistory.tsx`, `StudentDoanPhi.tsx`, `StudentSoDoan.tsx`, `StudentXepLoai.tsx`, `StudentChungNhan.tsx`, `StudentProfile.tsx`, `ChatRoom.tsx`.
* **API Clients (`api/`):** `axiosClient.ts`, `authApi.ts`, `hoatDongApi.ts`, `sinhVienApi.ts`, `doanPhiApi.ts`, `soDoanApi.ts`, `xepLoaiApi.ts`, `chungNhanApi.ts`, `chatApi.ts`, `settingsApi.ts`.
* **State & Realtime (`context/`, `hooks/`):** `AuthContext.tsx`, `SignalRContext.tsx`, `useSignalR.ts`.

---

## 4. Bản Đồ Mobile App (`e:\Android App\quanlidoanvien\lib\`)

* **Điểm khởi chạy & Cấu hình:** `main.dart`, `Utils.dart` (`baseUrl` tự nhận diện `localhost:5000` / `10.0.2.2:5000`).
* **Components:** `AppBarComponent.dart`, `BottomBarItemComponent.dart`, `ButtonComponent.dart`, `EmptyStateWidget.dart`, `StatusBadge.dart`, `TextFieldComponent.dart`.
* **Models & Services:** `StudentModel.dart`, `ActivityModel.dart`, `CheckInHistoryModel.dart` cùng `AuthService.dart`, `ActivityService.dart`, `CheckInService.dart`, `StudentService.dart`, `ChatService.dart`, `UploadService.dart`.
* **Views:**
  * `Views/Auth/`: `WelcomeView.dart`, `LoginView.dart`, `RegisterView.dart`
  * `Views/Dashboard/`: `HomeScreen.dart`, `DoanVienScreen.dart`, `CheckInScreen.dart`, `ChatScreen.dart`, `AccountScreen.dart`
  * `Views/Profile/` & `Views/Screen/`: `StudentInfoScreen.dart`, `ActivityDetail.dart`, `AllActivitiesScreen.dart`, `CheckInHistoryScreen.dart`, `QRCodeScreen.dart`

---

## 5. Lệnh Chạy & Kiểm Tra Nhanh

```powershell
# 1. Khởi chạy Backend API (port 5000)
cd f:\Github\DoanVienAPI
dotnet run

# 2. Khởi chạy Frontend Web (port 3000)
cd f:\Github\DoanVienAPI\frontend
npm run dev

# 3. Nạp dữ liệu mẫu vào SQL Server
cd f:\Github\DoanVienAPI
node prisma/seed.mjs

# 4. Kiểm tra lỗi TypeScript Frontend
cd f:\Github\DoanVienAPI\frontend
npx tsc --noEmit
```
