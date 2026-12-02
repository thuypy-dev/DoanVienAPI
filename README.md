# 🎓 DoanVienAPI - Youth Union Management & Digital Services Platform

> **Hệ thống quản lý công tác Đoàn và phong trào thanh niên toàn diện dành cho trường Đại học / Cao đẳng, tích hợp điểm danh QR, chứng nhận số, thanh toán đoàn phí VietQR, chat SignalR và trợ lý AI RAG.**

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![CI/CD](https://img.shields.io/badge/CI%2FCD-GitHub_Actions-2088FF?logo=github-actions&logoColor=white)
![Frontend](https://img.shields.io/badge/Frontend-Next.js_15_%7C_React_19_%7C_Tailwind-000000?logo=next.js&logoColor=white)
![Backend](https://img.shields.io/badge/Backend-ASP.NET_Core_9_%7C_EF_Core_%7C_SQL_Server-512BD4?logo=dotnet&logoColor=white)
![Realtime](https://img.shields.io/badge/Realtime-SignalR_%7C_WebSockets-0078D4?logo=microsoft&logoColor=white)
![AI Engine](https://img.shields.io/badge/AI-Google_Gemini_AI_RAG-FFD43B?logo=google&logoColor=black)
![Docker](https://img.shields.io/badge/Deployment-Docker_Compose_%7C_NUC_Server-2496ED?logo=docker&logoColor=white)

---

## 📖 1. Giới Thiệu Dự Án (Project Overview)

**DoanVienAPI** là nền tảng số hóa toàn diện quy trình nghiệp vụ công tác Đoàn – Hội trong môi trường Đại học / Cao đẳng, thay thế hoàn toàn việc quản lý thủ công bằng giấy tờ và file rời rạc.

Hệ thống kết nối đồng bộ giữa **Cán bộ Đoàn**, **Đoàn viên / Sinh viên** và **Cổng tra cứu công khai** trên nền tảng Web & Mobile, hỗ trợ tự động hóa từ khâu tổ chức sự kiện, điểm danh QR, thu đoàn phí qua VietQR, quản lý kho sổ đoàn vật lý đến cấp phát và xác thực giấy chứng nhận điện tử.

---

## 🎯 2. Phân Hệ & Chức Năng Cốt Lõi (Core Modules & Features)

Hệ thống được chia thành 3 phân hệ chuyên biệt theo từng nhóm người dùng:

### 1. Phân Hệ Sinh Viên / Đoàn Viên (`/portal`) 🎓
* **Hồ sơ & Thẻ đoàn điện tử:** Xem thông tin cá nhân, chi đoàn, chức vụ và xuất Thẻ đoàn viên số.
* **Hoạt động phong trào & Điểm danh QR:** Tìm kiếm, lọc sự kiện theo lĩnh vực (*Tình nguyện, Học thuật, Văn thể mỹ, Chính trị tư tưởng*), đăng ký tham gia và quét mã QR tại chỗ để tự động tích lũy điểm rèn luyện.
* **Giấy chứng nhận số (`/portal/chung-nhan`):** Nhận chứng nhận điện tử sau khi hoàn thành hoạt động, hỗ trợ tải file hoặc in trực tiếp theo mẫu chuẩn A4.
* **Đoàn phí trực tuyến (`/portal/doan-phi`):** Tra cứu công nợ đoàn phí theo từng kỳ học và quét mã **VietQR** để thanh toán nhanh.
* **Sổ đoàn (`/portal/so-doan`):** Theo dõi tình trạng tiếp nhận, vị trí lưu kho vật lý và gửi yêu cầu rút sổ khi chuyển sinh hoạt / tốt nghiệp.
* **Tự đánh giá xếp loại (`/portal/xep-loai`):** Chấm điểm rèn luyện và nộp phiếu tự đánh giá đoàn viên cuối năm.
* **Hỗ trợ trực tuyến & Trợ lý AI:** Nhắn tin realtime với cán bộ phụ trách hoặc hỏi đáp quy chế Đoàn cùng chatbot Gemini AI.

### 2. Phân Hệ Quản Trị / Cán Bộ Đoàn (`/admin`) 🛡️
* **Dashboard tổng quan:** Thống kê nhanh số lượng đoàn viên, tình hình thu đoàn phí, hoạt động sắp diễn ra và tiến độ xử lý sổ đoàn.
* **Quản lý hoạt động & Sự kiện:** Tạo/sửa/xóa sự kiện, giới hạn chỉ tiêu tham gia, sinh mã QR điểm danh độc quyền và xuất danh sách sinh viên ra Excel.
* **Quản lý hồ sơ & Phân quyền RBAC:** Quản lý dữ liệu đoàn viên toàn trường và phân quyền theo chức vụ (*Admin, Bí thư, Phó bí thư, Thủ quỹ, Cán bộ phong trào...*).
* **Cấp & Thu hồi chứng nhận:** Cấp chứng nhận hàng loạt theo hoạt động hoặc cấp đơn lẻ, thu hồi khi có sai sót và xuất danh sách Excel.
* **Quản lý kho sổ đoàn:** Đánh dấu mã vị trí lưu kho vật lý (ngăn tủ/kệ), tiếp nhận và phê duyệt yêu cầu rút sổ đoàn.
* **Quản lý thu đoàn phí:** Tạo đợt thu theo năm học, xác nhận biên lai thanh toán và xuất báo cáo đối soát thu chi.
* **Bình bầu xếp loại:** Phê duyệt kết quả đánh giá từ các chi đoàn và xét danh sách Đoàn viên Ưu tú.
* **Cài đặt hệ thống:** Cập nhật thông tin đơn vị, bật/tắt chế độ bảo trì và dọn dẹp lịch sử chat.

### 3. Trang Công Khai & Cổng Tra Cứu (`/`, `/verify`) 🔍
* **Cổng thông tin hoạt động:** Hiển thị lịch trình và thông tin các hoạt động phong trào đang mở đăng ký.
* **Xác thực chứng nhận:** Quét mã QR hoặc nhập mã chứng nhận để kiểm tra tính hợp lệ công khai theo thời gian thực.

---

## 🏗️ 3. Kiến Trúc Hệ Thống (System Architecture)

Hệ thống thiết kế theo mô hình **Client – Server tách biệt**, dùng chung REST API & SignalR Hub thông qua Next.js Reverse Proxy:

```text
┌──────────────────────────────────┐       ┌──────────────────────────────────┐
│     Web App (Next.js 15)         │       │     Mobile App (Flutter)         │
│  /portal  │  /admin  │  /verify  │       │   REST API  │  SignalR Client    │
└────────────────┬─────────────────┘       └────────────────┬─────────────────┘
                 │  Reverse Proxy (/api, /chathub, /uploads)│
                 ▼                                          ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                   Backend API (ASP.NET Core 9 + SignalR)                    │
│     JWT + RBAC (BCrypt)  │  Google OAuth  │  EF Core  │  RAG Service        │
└──────────────────────┬─────────────────────────────────┬────────────────────┘
                       │                                 │
                       ▼                                 ▼
┌─────────────────────────────────────┐   ┌───────────────────────────────────┐
│          SQL Server 2022            │   │      Google gemini-3.5-flash-lite │
│   EF Core Migrations + Prisma Seed  │   │  RAG Engine (Data_DoanVien.txt)   │
└─────────────────────────────────────┘   └───────────────────────────────────┘
```

* **Xác thực & Bảo mật:** Sử dụng **JWT Bearer Token** kết hợp phân quyền **RBAC**, mã hóa mật khẩu một chiều bằng **BCrypt** và hỗ trợ đăng nhập **Google OAuth**.
* **Giao tiếp Realtime:** Sử dụng **Microsoft SignalR** (`/chathub`) để nhắn tin tức thì giữa sinh viên và cán bộ, phân nhóm hội thoại theo từng Chi đoàn/Lớp.
* **Trợ lý AI RAG:** Tích hợp **Google Gemini 3.5-flash-lite** tra cứu ngữ nghĩa trực tiếp từ cẩm nang nghiệp vụ Đoàn (`Data/Data_DoanVien.txt`) để trả lời chính xác quy chế.
* **Next.js Reverse Proxy:** Toàn bộ request `/api`, `/chathub` và `/uploads` từ trình duyệt đi qua proxy của Next.js về backend port `5000`, xử lý triệt để CORS và ẩn cổng backend nội bộ.

---

## 🛠️ 4. Công Nghệ Sử Dụng (Tech Stack)

### Frontend (Web & Mobile)
* **Next.js 15 & React 19**: Framework xây dựng giao diện SSR/CSR hiệu năng cao với TypeScript.
* **Tailwind CSS**: Utility-first CSS framework cho giao diện hiện đại, đồng nhất trên mọi thiết bị.
* **Axios & Context API**: HTTP Client và quản lý trạng thái xác thực, kết nối SignalR toàn cục.
* **Flutter**: Ứng dụng di động đa nền tảng kết nối trực tiếp REST API và SignalR.

### Backend & Database
* **ASP.NET Core 9**: Web API hiệu năng cao, kiến trúc rõ ràng theo Controller – Service – Model.
* **Entity Framework Core & SQL Server 2022**: Quản lý dữ liệu quan hệ, đảm bảo tính toàn vẹn ACID và Migration tự động.
* **Prisma ORM (Seed CLI)**: Tự động hóa khởi tạo dữ liệu mẫu (`prisma seed`) trong môi trường Docker.
* **Microsoft SignalR**: Kênh truyền tải WebSockets thời gian thực cho hệ thống chat hỗ trợ.

### AI & Tiện Ích
* **Google Gemini 3.5-flash-lite**: Mô hình ngôn ngữ lớn kết hợp RAG phục vụ hỏi đáp nghiệp vụ Đoàn.
* **VietQR**: Tạo mã QR thanh toán đoàn phí động chính xác theo số tiền và nội dung giao dịch.

### DevOps & Triển Khai
* **Docker & Docker Compose**: Đóng gói đồng bộ toàn bộ dịch vụ (`backend`, `frontend`, `db`, `seeder`).
* **CI/CD Pipeline**: GitHub Actions (`Deploy to NUC Server`) tự động build và triển khai khi cập nhật nhánh `master`.

---

## 📂 5. Cấu Trúc Dự Án (Project Structure)

```bash
DoanVienAPI/
├── .github/workflows/       # Kịch bản CI/CD tự động deploy lên NUC Server
├── Controllers/             # API Controllers (Auth, Sinh viên, Hoạt động, Sổ đoàn, Chứng nhận...)
├── Data/                    # AppDbContext và cẩm nang nghiệp vụ Đoàn (Data_DoanVien.txt)
├── Hubs/                    # SignalR ChatHub xử lý kênh chat realtime
├── Migrations/              # Entity Framework Core Migrations
├── Models/                  # Database Entities và Request/Response DTOs
├── Services/                # Service gửi email OTP, xử lý nghiệp vụ và gọi Gemini AI
├── prisma/                  # Prisma Schema & prisma seed (tự động seed dữ liệu trong Docker)
├── frontend/                # Ứng dụng Web Next.js 15
│   └── src/
│       ├── app/             # Các trang (Admin, Portal, Login, Verify, Hoạt động...)
│       ├── components/      # UI components dùng chung và theo phân hệ
│       ├── context/         # AuthContext và SignalRContext
│       └── api/             # Các hàm gọi API backend bằng Axios
├── package.json             # Dependencies cho Prisma CLI & seed database (tách biệt với frontend/package.json)
├── Dockerfile               # Cấu hình build image hợp nhất cho hệ thống
├── docker-compose.yml       # Cấu hình chạy các container (db, backend, frontend)
├── deploy-nuc.sh            # Script triển khai nhanh hệ thống với Docker
└── .env.example             # File mẫu các biến môi trường
```

---

## 🚀 6. Hướng Dẫn Khởi Chạy (Getting Started)

### Cách 1: Khởi chạy nhanh bằng Docker (Khuyên dùng)

```bash
# 1. Clone repository
git clone https://github.com/thuypy-dev/DoanVienAPI.git
cd DoanVienAPI

# 2. Tạo file cấu hình môi trường từ mẫu
cp .env.example .env

# 3. Khởi chạy toàn bộ hệ thống
./deploy-nuc.sh
```
*(Hoặc chạy trực tiếp bằng lệnh: `docker compose up -d --build`)*

Sau khi khởi chạy thành công:
- **Frontend Web**: `http://localhost:3002` (Production: `https://qldoanvien.id.vn`)
- **Backend API & Swagger**: `http://localhost:5000/swagger`

### Cách 2: Chạy thủ công trên máy (Development)

**Yêu cầu tiên quyết:** [.NET 9.0 SDK](https://dotnet.microsoft.com/download/dotnet/9.0), [Node.js >= 18.x](https://nodejs.org/), SQL Server.

```bash
# 1. Chạy Backend (mặc định tại http://localhost:5000)
dotnet restore
dotnet run

# 2. Chạy Frontend (mặc định tại http://localhost:3002)
cd frontend
npm install
npm run dev
```

### Tài khoản dùng thử (Demo)

| Vai trò | Tên đăng nhập | Mật khẩu | Chức năng có thể test |
| :--- | :--- | :---: | :--- |
| **Quản trị viên (Admin)** | `admin` | `123456` | Toàn quyền trang Admin, tạo hoạt động, duyệt sổ đoàn, thu phí |
| **Bí thư chi đoàn** | `2180600001` | `123456` | Quản lý hoạt động, điểm danh sinh viên, duyệt xếp loại đoàn viên |
| **Thủ quỹ** | `2180600003` | `123456` | Quản lý đợt thu đoàn phí, duyệt biên lai, xuất file Excel |
| **Cán bộ phong trào** | `2180600004` | `123456` | Tạo sự kiện, tạo mã QR điểm danh tại chỗ |
| **Sinh viên / Đoàn viên** | `2180600007` | `123456` | Đăng ký hoạt động, xem thẻ đoàn, điểm danh QR, xem chứng nhận |

### Cấu hình biến môi trường (`.env`)

| Tên biến | Mặc định | Ý nghĩa |
| :--- | :--- | :--- |
| `PORT` | `5000` | Cổng mạng Backend API |
| `FRONTEND_PORT` | `3002` | Cổng mạng Frontend Next.js |
| `DOMAIN` | `localhost` | Tên miền hệ thống (đổi thành domain thật khi deploy) |
| `DB_PASSWORD` | `your_strong_password_here` | Mật khẩu tài khoản `sa` của SQL Server Docker |
| `JWT__KEY` | Chuỗi ký tự | Khóa bí mật ký token JWT (tối thiểu 32 ký tự) |
| `PASSWORD_ADMIN` | `123456` | Mật khẩu tài khoản admin khởi tạo |
| `DEFAULT_MEMBER_PASSWORD` | `123456` | Mật khẩu khởi tạo cho tài khoản đoàn viên mẫu |
| `SMTP_USER` / `SMTP_PASS` | — | Gmail & Mật khẩu ứng dụng để gửi OTP quên mật khẩu |
| `GOOGLE_CLIENT_ID` | — | Client ID từ Google Cloud Console cho Google OAuth |
| `GEMINI_API_KEY` | — | API key từ Google AI Studio cho trợ lý ảo |

*(Nếu chưa điền SMTP hoặc Gemini API Key, hệ thống vẫn chạy bình thường: mã OTP sẽ in ra console/terminal để test, và bot dùng bộ quy tắc nội bộ).*

---

## 📄 License

Phát hành theo giấy phép [MIT License](LICENSE).

Phát triển và duy trì bởi **Phan Đức Thụy** (`thuypy1209`). Mọi ý kiến đóng góp hoặc báo cáo lỗi vui lòng tạo [Issue](https://github.com/thuypy-dev/DoanVienAPI/issues) hoặc gửi Pull Request.