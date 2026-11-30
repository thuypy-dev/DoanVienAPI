#!/usr/bin/env bash
set -e

echo "========================================================"
echo "   TRIỂN KHAI HỆ THỐNG QUẢN LÝ ĐOÀN VIÊN LÊN NUCSERVER"
echo "========================================================"

# 1. Kiểm tra Docker & Compose
if docker compose version &> /dev/null; then
    COMPOSE_CMD="docker compose"
elif command -v docker-compose &> /dev/null; then
    COMPOSE_CMD="docker-compose"
else
    echo "❌ Lỗi: Máy chủ chưa cài Docker Compose."
    exit 1
fi

# 2. Khởi tạo .env nếu chưa có
if [ ! -f .env ]; then
    echo "📝 Khởi tạo file .env từ .env.example..."
    cp .env.example .env
fi

# 3. Build và khởi động toàn bộ containers
echo "📦 Đang build và khởi động các container..."
$COMPOSE_CMD up -d --build --remove-orphans

# 4. Dọn dẹp Docker images cũ để giải phóng dung lượng đĩa
echo "🧹 Dọn dẹp Docker images cũ..."
docker image prune -f || true

# 5. Lấy IP mạng LAN của máy chủ (nếu có)
SERVER_IP=$(hostname -I 2>/dev/null | awk '{print $1}' || echo "localhost")

echo ""
echo "========================================================"
echo "✅ Triển khai thành công hệ thống Quản Lý Đoàn Viên!"
echo "🌐 Domain Production:     https://qldoanvien.id.vn"
echo "👉 Web App (Mạng nội bộ): http://${SERVER_IP}:3002"
echo "👉 Backend API:           http://${SERVER_IP}:5000"
echo "📊 Trạng thái containers:  $COMPOSE_CMD ps"
echo "📜 Xem nhật ký (Logs):     $COMPOSE_CMD logs -f"
echo "========================================================"
