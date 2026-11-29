# 🇻🇳 Hệ Thống Quản Lý Đoàn Viên & Hoạt Động Phong Trào
### Modern Youth Union Management & Digital Activity Platform

[![.NET 9.0](https://img.shields.io/badge/.NET-9.0-512BD4?style=for-the-badge&logo=dotnet&logoColor=white)](https://dotnet.microsoft.com/)
[![Next.js 15](https://img.shields.io/badge/Next.js-15.5-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![SQL Server 2022](https://img.shields.io/badge/SQL_Server-2022-CC292B?style=for-the-badge&logo=microsoftsqlserver&logoColor=white)](https://www.microsoft.com/sql-server/)
[![Docker](https://img.shields.io/badge/Docker-Enabled-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
[![SignalR](https://img.shields.io/badge/Realtime-SignalR-F27A23?style=for-the-badge)](https://dotnet.microsoft.com/apps/aspnet/signalr)
[![AI Assistant](https://img.shields.io/badge/AI_Bot-Gemini_1.5_Flash-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://aistudio.google.com/)

> **Nền tảng chuyển đổi số toàn diện công tác Đoàn - Hội:** Tự động hóa quản lý hồ sơ đoàn viên, thẻ đoàn số, điểm danh QR, tự động cấp giấy chứng nhận số, thu nộp đoàn phí, sổ đoàn điện tử, bình bầu phân loại cuối năm, kênh chat hỗ trợ realtime và trợ lý ảo AI thông minh.

---

## 🌟 Tính Năng Nổi Bật

### 1. 🎓 Dành cho Sinh viên / Đoàn viên (`/portal`)
* **Thẻ Đoàn viên điện tử:** Tra cứu thông tin hồ sơ, chi đoàn, chức vụ, mã số đoàn viên và xuất thẻ đoàn số cá nhân.
* **Đăng ký hoạt động phong trào:** Tìm kiếm, lọc theo lĩnh vực (*Tình nguyện, Học thuật, Văn thể mỹ, Chính trị tư tưởng*) và đăng ký tham gia chỉ với 1 click.
* **Điểm danh QR & Tự động cộng điểm rèn luyện:** Quét mã QR tại sự kiện, hệ thống tự động ghi nhận tham gia, tích lũy điểm rèn luyện và cấp ngay **Giấy chứng nhận số**.
* **Thư viện Giấy chứng nhận số (`/portal/chung-nhan`):** Lưu trữ toàn bộ chứng nhận điện tử, hỗ trợ in mẫu chuẩn A4 và tải PDF.
* **Theo dõi Đoàn phí & VietQR (`/portal/doan-phi`):** Tra cứu công nợ đoàn phí từng học kỳ, quét mã VietQR tự động điền nội dung chuyển khoản và lưu biên lai.
* **Sổ đoàn điện tử (`/portal/so-doan`):** Theo dõi trạng thái tiếp nhận, vị trí lưu kho vật lý của sổ đoàn và gửi yêu cầu rút sổ khi chuyển sinh hoạt / tốt nghiệp.
* **Tự đánh giá & Phân loại (`/portal/xep-loai`):** Tự chấm điểm, nộp hồ sơ đánh giá đoàn viên và xét duyệt Đoàn viên Ưu tú.
* **Hỗ trợ trực tuyến & Trợ lý AI:** Chat trực tiếp với cán bộ phụ trách hoặc hỏi đáp quy chế Đoàn với **Gemini AI Bot**.

### 2. 🛡 Dành cho Cán bộ Đoàn & Ban Quản trị (`/admin`)
* **Dashboard Thống kê tổng quan:** Biểu đồ trực quan về số lượng đoàn viên, tỷ lệ nộp đoàn phí, hoạt động sắp diễn ra và tiến độ xử lý sổ đoàn.
* **Quản lý Hoạt động & Sinh mã QR:** Tạo sự kiện, giới hạn số lượng tham gia, tạo mã QR điểm danh độc quyền cho từng chương trình và xuất báo cáo danh sách tham gia sang **Excel**.
* **Quản lý Hồ sơ & Phân quyền RBAC:** Quản lý sinh viên toàn trường, phân quyền chức vụ chặt chẽ (*Admin, Bí thư, Phó Bí thư, Thủ quỹ, Cán bộ phong trào, Đoàn viên*).
* **Quản lý Đợt thu Đoàn phí:** Khởi tạo đợt thu theo năm học, phê duyệt thanh toán hàng loạt, xuất file Excel đối soát thu chi.
* **Quản lý Kho Sổ đoàn:** Gán mã vị trí ngăn tủ/kệ lưu trữ, duyệt yêu cầu rút sổ đoàn và phát hành giấy giới thiệu sinh hoạt đoàn.
* **Bình bầu & Chuẩn y Xếp loại:** Quy trình 3 bước chuẩn hóa: *Đoàn viên tự đánh giá -> Chi đoàn bình bầu -> Đoàn trường chuẩn y*.
* **Cấp Giấy chứng nhận hàng loạt:** Ký duyệt và cấp chứng nhận số có mã xác thực độc bản chống làm giả.
* **Cài đặt Hệ thống & Chế độ Bảo trì:** Bật/tắt chế độ bảo trì toàn hệ thống chỉ với một công tắc, cập nhật thông tin đơn vị và dọn dẹp dữ liệu chat định kỳ.

### 3. 🌐 Cổng Công Khai & Tra Cứu Toàn Dân (`/`, `/hoat-dong`, `/verify`)
* **Bảng tin hoạt động công khai:** Mọi người đều có thể xem lịch trình, kế hoạch phong trào mà không cần đăng nhập.
* **Cổng Tra cứu & Xác thực Giấy chứng nhận (`/verify/[code]`):** Nhà tuyển dụng, doanh nghiệp hoặc ban chấm điểm có thể nhập mã hoặc quét QR để kiểm tra tính chính xác và hợp pháp của chứng nhận số.

---

## 🏛 Kiến Trúc Hệ Thống (System Architecture)

```mermaid
graph TD
    User["👤 Người dùng / Sinh viên / Admin"]
    Mobile["📱 Mobile App (Flutter)"]
    
    subgraph Frontend ["Frontend Web Tier (Next.js 15 Standalone)"]
        PublicPages["Trang Công khai / Bảng tin / Tra cứu QR"]
        PortalPages["Cổng Sinh viên (Portal)"]
        AdminPages["Trung tâm Quản trị (Admin Dashboard)"]
        AuthContext["Auth Context & Route Guards"]
        SignalRClient["SignalR Realtime Client"]
    end

    subgraph Backend ["Backend API Tier (ASP.NET Core 9.0)"]
        Controllers["RESTful API Controllers (Auth, SinhVien, HoatDong, ChungNhan...)"]
        AuthService["JWT Bearer & BCrypt Password Hasher"]
        ChatHub["SignalR Hub (/chathub) - Realtime WebSockets"]
        AiService["Gemini 1.5 Flash AI Assistant (RAG Engine)"]
        EmailService["SMTP OTP Email Service (Gmail)"]
        DbSeeder["Auto Migration & Dynamic Seed Engine"]
    end

    subgraph Database ["Data & Storage Tier"]
        SQLServer[("SQL Server 2022 (EF Core)")]
        StaticFiles["Static File Storage (Uploads/Avatars/Certificates)"]
    end

    User -->|HTTPS :3000| Frontend
    Mobile -->|REST API :5000| Backend
    Frontend -->|Reverse Proxy /api| Backend
    Frontend <-->|WebSockets /chathub| ChatHub
    Backend -->|Entity Framework Core| SQLServer
    Backend --> StaticFiles
    AiService -->|Tra cứu Cẩm nang Đoàn| Backend
```

### Tech Stack Chi Tiết:
| Thành phần | Công nghệ | Chi tiết |
| :--- | :--- | :--- |
| **Backend Framework** | **ASP.NET Core 9.0** | C# 13, RESTful API, Minimal API & Controllers, Dependency Injection |
| **ORM & Database** | **EF Core + SQL Server 2022** | Code-First Migrations, Dynamic DbSeeder, QuanLyDoanVien DB |
| **Bảo mật & Xác thực** | **JWT Bearer + BCrypt** | Phân quyền RBAC 6 cấp độ, Google OAuth 2.0 Identity Services |
| **Giao tiếp Realtime** | **Microsoft SignalR** | WebSockets Hub (`/chathub`), chat phân nhóm theo Lớp/Chi đoàn |
| **Trí tuệ Nhân tạo (AI)** | **Google Gemini 1.5 Flash** | Tích hợp RAG tra cứu cẩm nang nghiệp vụ Đoàn (`Data_DoanVien.txt`) |
| **Frontend Framework** | **Next.js 15.5 (App Router)** | React 19, TypeScript, Standalone Output |
| **Giao diện & Styling** | **Tailwind CSS + Lucide Icons** | Design System hiện đại, responsive 100% mobile/tablet/desktop |
| **Thư viện Xuất file** | **EPPlus & QRCoder** | Xuất báo cáo Excel chuyên nghiệp, sinh mã QR vector tự động |
| **Triển khai & DevOps** | **Docker & Docker Compose** | Multi-stage build, GitHub Actions CI/CD, NUC Mini PC, Cloudflare Tunnel |

---

## 🚀 Hướng Dẫn Cài Đặt & Khởi Chạy

### Cách 1: Khởi chạy bằng Docker Compose (Khuyên dùng - Plug & Play)

Dự án đã được đóng gói **Zero-Config**. Bạn chỉ cần cài đặt [Docker Desktop](https://www.docker.com/) và thực hiện:

```bash
# 1. Clone mã nguồn
git clone https://github.com/thuypy1209/DoanVienAPI.git
cd DoanVienAPI

# 2. Khởi tạo file biến môi trường từ mẫu
cp .env.example .env

# 3. Khởi động toàn bộ hệ thống (Database, Backend, Frontend)
./deploy-nuc.sh
# Hoặc gõ lệnh trực tiếp: docker compose up -d --build
```

 Hệ thống sẽ tự động:
1. Kéo image và khởi chạy **SQL Server 2022**.
2. Build và khởi chạy **Backend ASP.NET Core (.NET 9)** tại cổng `5000`.
3. Tự động kiểm tra kết nối, **chạy Migrate CSDL** và **nạp sẵn dữ liệu mẫu (Seed Data)** gồm tài khoản Admin, cán bộ chi đoàn, danh sách hoạt động và tin nhắn chào mừng.
4. Build và chạy **Frontend Next.js 15** tại cổng `3000`.

Truy cập ngay:
* **Web Frontend:** `http://localhost:3000`
* **Backend API & Swagger:** `http://localhost:5000/swagger`

---

### Cách 2: Khởi chạy Thủ công từng phần (Dành cho Lập trình viên)

#### 1. Yêu cầu môi trường:
* [.NET 9.0 SDK](https://dotnet.microsoft.com/download/dotnet/9.0)
* [Node.js (v18+)](https://nodejs.org/) & `npm`
* [SQL Server](https://www.microsoft.com/sql-server/) (LocalDB hoặc SQL Server 2019/2022)

#### 2. Chạy Backend:
```bash
# Tại thư mục gốc DoanVienAPI
dotnet restore
dotnet build
dotnet run
```
*Backend sẽ lắng nghe tại `http://localhost:5000`.*

#### 3. Chạy Frontend:
```bash
cd frontend
npm install
npm run dev
```
*Frontend sẽ lắng nghe tại `http://localhost:3000`.*

---

## 👥 Tài Khoản Mẫu Trải Nghiệm (Demo Accounts)

Hệ thống được khởi tạo sẵn các tài khoản mẫu để bạn kiểm thử đầy đủ các vai trò:

| Vai trò (Role) | Tài khoản (MSSV / Username) | Mật khẩu mặc định | Quyền hạn chính |
| :--- | :--- | :---: | :--- |
| **Quản Trị Viên (Admin)** | `admin` | `123456` | Toàn quyền quản trị hệ thống, duyệt mọi nghiệp vụ |
| **Bí Thư Đoàn Trường** | `2180600001` | `123456` | Quản lý toàn bộ hoạt động, ký duyệt chứng nhận |
| **Phó Bí Thư** | `2180600002` | `123456` | Phụ trách chuyên môn, duyệt xếp loại đoàn viên |
| **Thủ Quỹ** | `2180600003` | `123456` | Quản lý đợt thu đoàn phí, đối soát biên lai |
| **Cán Bộ Phong Trào** | `2180600004` | `123456` | Quản lý hoạt động, điểm danh QR tại sự kiện |
| **Đoàn Viên Sinh Viên** | `2180600007` | `123456` | Đăng ký hoạt động, xem thẻ đoàn, nộp đoàn phí |

> *(Mật khẩu mặc định có thể tùy chỉnh dễ dàng qua biến `PASSWORD_ADMIN` và `DEFAULT_MEMBER_PASSWORD` trong file `.env`)*

---

## ⚙️ Cấu Hình Biến Môi Trường (`.env`)

Dự án cung cấp tệp [.env.example](file:///f:/Github/DoanVienAPI/.env.example) được cấu trúc thành 8 nhóm rõ ràng:

```env
# 1. CỔNG MẠNG & TÊN MIỀN
PORT=5000
FRONTEND_PORT=3000
DOMAIN=localhost
PUBLIC_URL=http://localhost:3000

# 2. CƠ SỞ DỮ LIỆU SQL SERVER
DB_PASSWORD=your_strong_password_here
MSSQL_SA_PASSWORD=your_strong_password_here
DB_PORT=1433
DB_NAME=DoanVienDB

# 3. BẢO MẬT JWT AUTHENTICATION
JWT__KEY=your_jwt_secret_key_minimum_32_characters_here
JWT__ISSUER=DoanVienAPI
JWT__AUDIENCE=DoanVienWeb
JWT_EXPIRE_HOURS=30

# 4. TÀI KHOẢN ADMIN KHỞI TẠO
ADMIN_MSSV=admin
PASSWORD_ADMIN=123456
DEFAULT_MEMBER_PASSWORD=123456

# 5. GỬI EMAIL SMTP (MÃ OTP QUÊN MẬT KHẨU)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_gmail_app_password_here

# 6. GOOGLE OAUTH 2.0
GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com

# 7. TRỢ LÝ ẢO AI & GEMINI BOT
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-1.5-flash
```

> **Lưu ý:** Nếu chưa cấu hình `SMTP_PASS` hoặc `GEMINI_API_KEY`, hệ thống vẫn hoạt động bình thường nhờ chế độ **Dev Mode** (tự in mã OTP ra console) và **Local Rule-based Bot** tích hợp sẵn.

---

## 📱 Khả Năng Mở Rộng Ứng Dụng Di Động (Mobile App)

Nhờ kiến trúc **Headless RESTful API**, hệ thống kết nối trực tiếp với ứng dụng di động đa nền tảng **Flutter** (`e:\Android App\laptrinhdidong`):
* Dùng chung 100% CSDL và logic nghiệp vụ.
* Xác thực đồng bộ qua chuẩn **JWT Bearer Token**.
* Điểm danh nhanh bằng camera điện thoại thông qua thư viện `mobile_scanner`.
* Nhận tin nhắn chat và thông báo thời gian thực qua `signalr_netcore`.

---

## 📂 Cấu Trúc Thư Mục Dự Án

```
DoanVienAPI/
├── Controllers/            # API Controllers (Auth, SinhVien, HoatDong, ChungNhan, SoDoan...)
├── Data/                   # AppDbContext, DbSeeder (Auto Seed), Cẩm nang kiến thức AI
├── Hubs/                   # SignalR ChatHub xử lý Realtime WebSockets
├── Migrations/             # Entity Framework Core Migrations
├── Models/                 # Database Entities & DTOs
├── Services/               # EmailService (SMTP OTP), AiBotService (Gemini RAG)
├── wwwroot/                # Lưu trữ avatar, ảnh hoạt động, tài liệu tải lên
├── .github/workflows/      # GitHub Actions CI/CD Pipeline (Deploy to NUC Server)
├── docker-compose.yml      # Cấu hình Docker Compose đa dịch vụ
├── deploy-nuc.sh           # Script tự động hóa triển khai Production
├── .env.example            # Mẫu cấu hình biến môi trường chuẩn 8 phần
│
└── frontend/               # Ứng dụng Next.js 15 (App Router)
    ├── src/
    │   ├── api/            # Axios API Clients gọi Backend
    │   ├── app/            # Tuyến đường Next.js (Admin, Portal, Verify, Chat, Login...)
    │   ├── components/     # UI Components (Features, Layout, Common)
    │   ├── context/        # React Context (AuthContext, SignalRContext)
    │   └── types/          # TypeScript Type Definitions
    ├── next.config.mjs     # Cấu hình Reverse Proxy & Standalone Output
    ├── package.json        # Dependencies Next.js, React 19, Lucide
    └── Dockerfile          # Multi-stage Docker build cho Frontend
```

---

## 🛡 Bảo Mật & Tiêu Chuẩn Lập Trình (Best Practices)

1. **Không Hardcode Mật Khẩu:** Tuyệt đối không lưu mật khẩu trần trong code; 100% mật khẩu được băm an toàn bằng thuật toán **BCrypt Cost Factor 11**.
2. **Tuân thủ 12-Factor App:** Toàn bộ thông tin nhạy cảm (Secret Keys, SMTP Credentials, Database Passwords) được tách biệt ra tệp `.env` và bảo vệ trong `.gitignore`.
3. **CORS & Reverse Proxy an toàn:** Tận dụng Next.js Reverse Proxy để chuyển tiếp an toàn các request `/api`, `/chathub` và `/uploads`, ngăn chặn lỗi Mixed Content và lộ port backend ra bên ngoài.
4. **Chế độ Bảo trì Hệ thống:** Tích hợp middleware chặn truy cập khi quản trị viên kích hoạt bảo trì nâng cấp hệ thống.

---

## 📄 Giấy Phép & Tác Quyền

Dự án được phát triển và duy trì bởi **Nguyễn Minh Huy** (thuypy1209).  
Mọi ý kiến đóng góp, báo cáo lỗi hoặc yêu cầu tính năng mới vui lòng tạo [Issue](https://github.com/thuypy1209/DoanVienAPI/issues) hoặc gửi Pull Request.
