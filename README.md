# 🌾 HITAKA - HỆ THỐNG GIẢI PHÁP NÔNG NGHIỆP TOÀN DIỆN
> **Kiến trúc:** .NET 8 Web API + SignalR Realtime + React TypeScript SPA + PostgreSQL 16 + Nginx Gateway (Full Dockerized)

---

## 📑 MỤC LỤC
1. [Giới thiệu Kiến trúc](#1-giới-thiệu-kiến-trúc)
2. [Yêu cầu & Cài đặt Docker](#2-yêu-cầu--cài-đặt-docker)
3. [Cấu hình Biến Môi Trường (.env)](#3-cấu-hình-biến-môi-trường-env)
4. [Khởi chạy Hệ thống Bằng 1 Lệnh Duy Nhất](#4-khởi-chạy-hệ-thống-bằng-1-lệnh-duy-nhất)
5. [Các Lệnh Quản Trị & Vận Hành](#5-các-lệnh-quản-trị--vận-hành)
6. [Quản lý Dữ liệu Database (Backup & Restore)](#6-quản-lý-dữ-liệu-database-backup--restore)
7. [Hướng dẫn Triển khai lên VPS Cloud (Ubuntu Linux)](#7-hướng-dẫn-triển-khai-lên-vps-cloud-ubuntu-linux)
8. [Cấu hình Tên Miền (Domain) & Chứng Chỉ SSL/HTTPS Miễn Phí](#8-cấu-hình-tên-miền-domain--chứng-chỉ-sslhttps-miễn-phí)

---

## 1. Giới thiệu Kiến trúc

Hệ thống được đóng gói hoàn chỉnh thành các Docker Containers độc lập, kết nối qua mạng nội bộ `hitaka_network`:

| Container | Công nghệ | Cổng nội bộ | Vai trò |
| :--- | :--- | :--- | :--- |
| **hitaka-gateway** | Nginx Alpine | 80, 8080, 443 | Cổng Reverse Proxy, SSL Termination, WebSockets Proxying cho SignalR |
| **hitaka-client** | React + Vite + Nginx | 80 | Website khách hàng công khai (SEO, Live Search, Giới thiệu, Danh mục, Tin tức) |
| **hitaka-admin** | React + Vite + Nginx | 80 | Bảng điều khiển quản trị (CRUD Sản phẩm, Bài viết, Phản hồi liên hệ Realtime) |
| **hitaka-api** | ASP.NET Core 8.0 | 5000 | Backend RESTful API, Tự động Migrate Database, SignalR Hub |
| **hitaka-postgres** | PostgreSQL 16 Alpine | 5432 | Cơ sở dữ liệu chính, Volume lưu trữ dữ liệu an toàn |

---

## 2. Yêu cầu & Cài đặt Docker

### A. Trên Máy Tính Cá Nhân (Windows / MacOS)
1. Tải và cài đặt **Docker Desktop**: [https://www.docker.com/products/docker-desktop/](https://www.docker.com/products/docker-desktop/)
2. Đảm bảo Docker Desktop đang chạy (biểu tượng cá voi màu xanh lá cây).

### B. Trên Máy Chủ VPS (Ubuntu 22.04 / 24.04 LTS)
Chạy các lệnh sau để cài đặt Docker và Docker Compose plugin:
```bash
# 1. Cập nhật hệ thống
sudo apt update && sudo apt upgrade -y

# 2. Cài đặt các gói phụ trợ
sudo apt install -y ca-certificates curl gnupg lsb-release

# 3. Thêm khóa GPG của Docker
sudo mkdir -p /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg

# 4. Thêm repository Docker
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# 5. Cài đặt Docker Engine & Docker Compose
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# 6. Kiểm tra phiên bản
docker --version
docker compose version
```

---

## 3. Cấu hình Biến Môi Trường (.env)

Trước khi chạy, sao chép file cấu hình mẫu `.env.example` thành `.env`:

```bash
# Windows PowerShell:
Copy-Item .env.example .env

# Linux / MacOS:
cp .env.example .env
```

Nội dung file `.env` (bạn có thể tùy chỉnh theo nhu cầu):
```env
# =========================================================
# HITAKA APPLICATION - ENVIRONMENT CONFIGURATION
# =========================================================

# Cấu hình Cơ sở dữ liệu PostgreSQL
POSTGRES_DB=hitaka
POSTGRES_USER=postgres
POSTGRES_PASSWORD=MatKhauBaoMatDatabase2026!
DB_HOST=postgres
DB_PORT=5432

# Môi trường chạy của .NET (Production / Development)
ASPNETCORE_ENVIRONMENT=Production

# Cổng truy cập bên ngoài
HTTP_PORT=80
ADMIN_PORT=8080
HTTPS_PORT=443

# Cấu hình Tên Miền / SSL (Dùng khi deploy VPS)
DOMAIN_NAME=hitaka.vn
ADMIN_DOMAIN_NAME=admin.hitaka.vn
LETSENCRYPT_EMAIL=info@hitaka.vn
```

---

## 4. Khởi chạy Hệ thống Bằng 1 Lệnh Duy Nhất

Để build tất cả Docker images và khởi chạy toàn bộ 5 container:

```bash
docker compose up -d --build
```

### Các đường dẫn truy cập mặc định:
- 🌐 **Website Khách Hàng (Client):** [http://localhost](http://localhost) (hoặc `http://<IP_VPS>`)
- 🛠️ **Trang Quản Trị (Admin Console):** [http://localhost:8080](http://localhost:8080) (hoặc `http://<IP_VPS>:8080`)
- 📖 **Swagger API Docs:** [http://localhost/swagger](http://localhost/swagger)
- ⚡ **SignalR Realtime Hub:** `ws://localhost/hubs/hitaka`
- 🩺 **Health Check API:** [http://localhost/api/health](http://localhost/api/health)

> **Lưu ý:** Khi container `api` khởi chạy lần đầu tiên, hệ thống sẽ **tự động chạy Database Migration** để khởi tạo toàn bộ bảng trong PostgreSQL mà không cần chạy lệnh thủ công.

---

## 5. Các Lệnh Quản Trị & Vận Hành

### Kiểm tra trạng thái các container đang chạy:
```bash
docker compose ps
```

### Xem Log thời gian thực (Realtime Logs):
```bash
# Xem log toàn bộ hệ thống:
docker compose logs -f

# Xem riêng log của Backend API:
docker compose logs -f api

# Xem log của Database PostgreSQL:
docker compose logs -f postgres

# Xem log của Nginx Gateway:
docker compose logs -f nginx
```

### Khởi động lại các container:
```bash
docker compose restart
```

### Dừng hệ thống (Dữ liệu Database và Uploads vẫn được giữ nguyên):
```bash
docker compose stop
```

### Tắt và xóa containers (Không mất dữ liệu Persistent Volume):
```bash
docker compose down
```

### Rebuild lại code mới sau khi cập nhật:
```bash
docker compose up -d --build
```

### Dọn dẹp images cũ không dùng:
```bash
docker image prune -f
```

---

## 6. Quản lý Dữ liệu Database (Backup & Restore)

Dữ liệu PostgreSQL được lưu an toàn trong Docker Named Volume `hitaka_pgdata`.

### A. Sao lưu Database (Backup):
```bash
# Tạo file backup .sql có đóng dấu ngày giờ
docker compose exec -T postgres pg_dump -U postgres hitaka > backup_hitaka_$(date +%Y%m%d_%H%M%S).sql
```

### B. Khôi phục Database (Restore):
```bash
# Phục hồi dữ liệu từ file backup .sql
docker compose exec -T postgres psql -U postgres -d hitaka < backup_hitaka_20260826.sql
```

---

## 7. Hướng dẫn Triển khai lên VPS Cloud (Ubuntu Linux)

### Bước 1: Chuẩn bị VPS
- Thuê VPS (Cấu hình khuyến nghị: 2 Core CPU, 2GB - 4GB RAM, 40GB SSD).
- Đăng nhập SSH vào VPS: `ssh root@<IP_VPS>`

### Bước 2: Clone Source Code về VPS
```bash
cd /var/www
git clone <URL_REPO_CUA_BAN> hitaka
cd hitaka
```

### Bước 3: Thiết lập cấu hình Production
```bash
cp .env.example .env
nano .env # Điền mật khẩu an toàn và domain của bạn
```

### Bước 4: Khởi chạy
```bash
docker compose up -d --build
```

---

## 8. Cấu hình Tên Miền (Domain) & Chứng Chỉ SSL/HTTPS Miễn Phí

### Bước 1: Trỏ DNS Tên Miền
Đăng nhập vào trang quản lý DNS tên miền (Cloudflare, Namecheap, Pavietnam, Matbao...):
- Bản ghi `A`: `@` $\rightarrow$ `<IP_VPS>`
- Bản ghi `A`: `admin` $\rightarrow$ `<IP_VPS>`
- Bản ghi `CNAME`: `www` $\rightarrow$ `hitaka.vn`

### Bước 2: Cấp chứng chỉ SSL miễn phí bằng Certbot
Chạy lệnh cấp chứng chỉ Let's Encrypt qua Docker Certbot:
```bash
docker run -it --rm --name certbot \
  -v hitaka_certbot_etc:/etc/letsencrypt \
  -v hitaka_certbot_var:/var/www/certbot \
  certbot/certbot certonly --webroot \
  --webroot-path=/var/www/certbot \
  --email info@hitaka.vn --agree-tos --no-eff-email \
  -d hitaka.vn -d www.hitaka.vn -d admin.hitaka.vn
```

Sau khi có chứng chỉ, Nginx sẽ tự động nhận diện chứng chỉ trong volume `hitaka_certbot_etc` và kích hoạt HTTPS cổng 443 bảo mật tuyệt đối!

---

*© 2026 CÔNG TY CỔ PHẦN HITAKA (HITAKA JSC). Mọi quyền được bảo lưu.*
