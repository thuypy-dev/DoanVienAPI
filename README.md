# Quản Lý Đoàn Viên (DoanVienAPI)

Hệ thống quản lý công tác Đoàn và phong trào thanh niên dành cho trường Đại học / Cao đẳng, hỗ trợ theo dõi hoạt động phong trào, điểm danh bằng mã QR, quản lý sổ đoàn, thu đoàn phí và cấp giấy chứng nhận điện tử.

Dự án bao gồm:
* **Backend:** ASP.NET Core 9 (Web API, SignalR, Entity Framework Core)
* **Frontend Web:** Next.js 15 (React 19, TypeScript, Tailwind CSS)
* **Cơ sở dữ liệu:** SQL Server 2022
* **Mobile :** Flutter (kết nối qua REST API và SignalR)
* **Đóng gói & Triển khai:** Docker & Docker Compose

---

## 📌 Các chức năng chính

### 1. Phân hệ Sinh viên / Đoàn viên (`/portal`)
* **Hồ sơ & Thẻ đoàn:** Xem thông tin cá nhân, chi đoàn, chức vụ và xem/xuất Thẻ đoàn viên điện tử.
* **Hoạt động phong trào:** Tìm kiếm, lọc theo lĩnh vực (*Tình nguyện, Học thuật, Văn thể mỹ, Chính trị tư tưởng*) và đăng ký tham gia sự kiện.
* **Điểm danh QR:** Quét mã QR tại sự kiện để ghi nhận tham gia và tự động tích lũy điểm rèn luyện.
* **Giấy chứng nhận số (`/portal/chung-nhan`):** Nhận giấy chứng nhận điện tử sau khi hoàn thành hoạt động, có thể tải file hoặc in mẫu chuẩn A4.
* **Đoàn phí (`/portal/doan-phi`):** Tra cứu công nợ đoàn phí các kỳ học, quét mã VietQR để thanh toán nhanh.
* **Sổ đoàn (`/portal/so-doan`):** Theo dõi tình trạng tiếp nhận, vị trí lưu kho của sổ đoàn vật lý và gửi yêu cầu rút sổ khi chuyển sinh hoạt / tốt nghiệp.
* **Tự đánh giá xếp loại (`/portal/xep-loai`):** Chấm điểm rèn luyện và nộp phiếu tự đánh giá đoàn viên cuối năm.
* **Hỗ trợ trực tuyến & Trợ lý ảo:** Nhắn tin realtime với cán bộ phụ trách hoặc hỏi đáp quy chế Đoàn với chatbot Gemini AI.

### 2. Phân hệ Quản trị / Cán bộ Đoàn (`/admin`)
* **Dashboard tổng quan:** Thống kê nhanh số lượng đoàn viên, tình hình thu đoàn phí, các hoạt động sắp diễn ra và tiến độ xử lý sổ đoàn.
* **Quản lý hoạt động:** Tạo/sửa/xóa sự kiện, giới hạn số lượng tham gia, tạo mã QR điểm danh độc quyền và xuất danh sách sinh viên tham gia ra Excel.
* **Quản lý hồ sơ đoàn viên:** Quản lý sinh viên toàn trường, phân quyền tài khoản theo chức vụ (*Admin, Bí thư, Phó bí thư, Thủ quỹ, Cán bộ phong trào...*).
* **Cấp chứng nhận:** Cấp giấy chứng nhận theo hoạt động hoặc cấp đơn lẻ, quản lý thu hồi và xuất danh sách ra Excel.
* **Quản lý kho sổ đoàn:** Ghi nhận mã vị trí lưu kho vật lý (ngăn tủ/kệ), tiếp nhận và phê duyệt yêu cầu rút sổ đoàn.
* **Quản lý thu đoàn phí:** Tạo đợt thu theo năm học, xác nhận thanh toán và xuất báo cáo đối soát thu chi.
* **Bình bầu xếp loại:** Phê duyệt kết quả đánh giá đoàn viên từ các chi đoàn và xét danh sách Đoàn viên Ưu tú.
* **Cài đặt hệ thống:** Cập nhật thông tin đơn vị, bật/tắt chế độ bảo trì hệ thống và dọn dẹp lịch sử chat.

### 3. Trang công khai & Tra cứu (`/`, `/verify`)
* Xem lịch trình và thông tin các hoạt động phong trào đang mở.
* Cổng tra cứu giấy chứng nhận: Quét mã QR hoặc nhập mã chứng nhận để kiểm tra tính hợp lệ công khai.

---

## 🛠 Kiến trúc hệ thống

Hệ thống được thiết kế theo mô hình Client - Server tách biệt, dùng chung API:

```mermaid
flowchart LR
    Web["Web App\n(Next.js 15)"] -- REST API --> Backend["Backend API\n(ASP.NET Core 9)"]
    Web <-- SignalR (WebSockets) --> Backend
    Mobile["Mobile App\n(Flutter)"] -- REST API / SignalR --> Backend
    Backend -- EF Core --> DB[("SQL Server 2022")]
    Backend -- Tra cứu quy chế --> Gemini["Google Gemini AI\n(RAG Engine)"]
```

* **Xác thực & Bảo mật:** Dùng JWT Bearer Token kết hợp phân quyền theo vai trò (RBAC). Mật khẩu được mã hóa một chiều bằng thuật toán BCrypt. Hỗ trợ đăng nhập nhanh bằng Google OAuth.
* **Giao tiếp Realtime:** Dùng Microsoft SignalR (Hub `/chathub`) để gửi nhận tin nhắn tức thì giữa sinh viên và cán bộ, phân nhóm hội thoại theo từng Chi đoàn/Lớp.
* **Tích hợp Trợ lý AI:** Chatbot sử dụng Google Gemini 1.5 Flash kết hợp cơ chế RAG, tự động tìm kiếm thông tin liên quan trong cẩm nang nghiệp vụ Đoàn (`Data/Data_DoanVien.txt`) để trả lời chính xác quy chế.
* **Next.js Reverse Proxy:** Mọi request gọi `/api`, `/chathub` và `/uploads` từ trình duyệt đều đi qua reverse proxy của Next.js về backend port 5000, giúp xử lý triệt để bài toán CORS và không để lộ cổng backend ra ngoài.

---

## 🚀 Hướng dẫn cài đặt & khởi chạy

### Cách 1: Chạy bằng Docker (Khuyên dùng)

Dự án đã được cấu hình sẵn Docker Compose, cơ sở dữ liệu và dữ liệu mẫu sẽ tự động khởi tạo khi chạy:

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

Sau khi khởi động xong:
* **Frontend Web:** `http://localhost:3002`
* **Backend API & Swagger:** `http://localhost:5000/swagger`

---

### Cách 2: Chạy thủ công trên máy (Development)

#### Yêu cầu:
* [.NET 9.0 SDK](https://dotnet.microsoft.com/download/dotnet/9.0)
* [Node.js (v18+)](https://nodejs.org/)
* SQL Server (LocalDB hoặc SQL Server bản cài đặt)

#### 1. Chạy Backend:
```bash
dotnet restore
dotnet run
```
*Backend sẽ chạy tại `http://localhost:5000`. Khi khởi động lần đầu, hệ thống sẽ tự động chạy migration CSDL và seed sẵn tài khoản mẫu.*

#### 2. Chạy Frontend:
```bash
cd frontend
npm install
npm run dev
```
*Frontend sẽ chạy tại `http://localhost:3002`.*

---

## 👥 Tài khoản dùng thử (Demo)

Hệ thống có sẵn các tài khoản mẫu trong CSDL để tiện kiểm thử phân quyền:

| Vai trò | Tên đăng nhập | Mật khẩu | Chức năng có thể test |
| :--- | :--- | :---: | :--- |
| **Quản trị viên (Admin)** | `admin` | `123456` | Toàn quyền trang Admin, tạo hoạt động, duyệt sổ đoàn, thu phí |
| **Bí thư chi đoàn** | `2180600001` | `123456` | Quản lý hoạt động, điểm danh sinh viên, duyệt xếp loại đoàn viên |
| **Thủ quỹ** | `2180600003` | `123456` | Quản lý đợt thu đoàn phí, duyệt biên lai, xuất file Excel |
| **Cán bộ phong trào** | `2180600004` | `123456` | Tạo sự kiện, tạo mã QR điểm danh tại chỗ |
| **Sinh viên / Đoàn viên** | `2180600007` | `123456` | Đăng ký hoạt động, xem thẻ đoàn, điểm danh QR, xem chứng nhận |

---

## ⚙️ Cấu hình biến môi trường (`.env`)

Các biến cấu hình chính trong file `.env.example`:

| Tên biến | Mặc định | Ý nghĩa |
| :--- | :--- | :--- |
| `PORT` | `5000` | Cổng mạng Backend API |
| `FRONTEND_PORT` | `3002` | Cổng mạng Frontend Next.js |
| `DOMAIN` | `localhost` | Tên miền hệ thống (chuyển thành domain thật khi deploy) |
| `DB_PASSWORD` | `your_strong_password_here` | Mật khẩu tài khoản `sa` của SQL Server Docker |
| `JWT__KEY` | Chuỗi ký tự | Khóa bí mật dùng để ký token JWT (tối thiểu 32 ký tự) |
| `PASSWORD_ADMIN` | `123456` | Mật khẩu tài khoản admin khởi tạo |
| `DEFAULT_MEMBER_PASSWORD` | `123456` | Mật khẩu khởi tạo cho các tài khoản đoàn viên mẫu |
| `SMTP_USER` / `SMTP_PASS` | — | Tài khoản Gmail và Mật khẩu ứng dụng để gửi mã OTP quên mật khẩu |
| `GOOGLE_CLIENT_ID` | — | Client ID từ Google Cloud Console cho đăng nhập Google OAuth |
| `GEMINI_API_KEY` | — | API key từ Google AI Studio cho trợ lý ảo |

*(Nếu chưa điền SMTP hoặc Gemini API Key, hệ thống vẫn chạy bình thường: mã OTP sẽ tự in ra console/terminal để test, và bot sẽ dùng bộ quy tắc nội bộ có sẵn).*

---

## 📂 Cấu trúc thư mục

```
DoanVienAPI/
├── Controllers/          # API Controller (Auth, Sinh viên, Hoạt động, Sổ đoàn, Chứng nhận...)
├── Data/                 # AppDbContext, file cẩm nang nghiệp vụ Đoàn
├── Hubs/                 # SignalR ChatHub xử lý kênh chat realtime
├── Migrations/           # Entity Framework Core Migrations
├── Models/               # Các Database Entity và Request/Response DTO
├── Services/             # Service gửi email OTP và gọi API Gemini AI
├── Data/                 # AppDbContext và file cẩm nang nghiệp vụ Đoàn
├── prisma/               # Schema & prisma seed (tự động seed dữ liệu trong Docker)
├── package.json          # Dependencies cho Prisma CLI & seed database (tách biệt với frontend/package.json)
├── deploy-nuc.sh         # Script triển khai hệ thống với Docker
├── docker-compose.yml    # File cấu hình chạy các container (db, backend, frontend)
├── .env.example          # File mẫu các biến môi trường
│
└── frontend/             # Ứng dụng Web Next.js 15
    └── src/
        ├── app/          # Các trang (Admin, Portal, Login, Verify, Hoạt động...)
        ├── components/   # UI components dùng chung và components theo tính năng
        ├── context/      # AuthContext và SignalRContext
        └── api/          # Các hàm gọi API backend bằng Axios
```

---

## 📄 Giấy phép & Tác giả

Phát hành theo giấy phép [MIT License](LICENSE).
Dự án được phát triển và duy trì bởi **Phan Đức Thụy** (thuypy1209).  
Mọi ý kiến đóng góp hoặc báo cáo lỗi vui lòng tạo [Issue](https://github.com/thuypy-dev/DoanVienAPI/issues) hoặc gửi Pull Request.
