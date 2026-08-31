@echo off
chcp 65001 >nul
title HITAKA - Khoi Chay He Thong Tu Dong

echo ===================================================
echo       KHOI CHAY HE THONG HITAKA BANG DOCKER
echo ===================================================
echo.

:: 1. Kiem tra Docker Desktop
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo [!] LOI: Docker Desktop chua duoc bat hoac chua duoc cai dat!
    echo.
    echo Vui long mo phan mem Docker Desktop tren may tinh truoc.
    echo Neu may chua co Docker, tai tai: https://www.docker.com/products/docker-desktop/
    echo.
    pause
    exit /b 1
)

:: 2. Tu dong tao file .env neu chua co
if not exist ".env" (
    echo [*] Dang tao file cau hinh .env tu .env.example...
    copy .env.example .env >nul
)

:: 3. Kiem tra co Cloudflare Tunnel Token hay khong
set TUNNEL_FLAG=
findstr /R /C:"^CLOUDFLARE_TUNNEL_TOKEN=[a-zA-Z0-9_-][a-zA-Z0-9_-]*" .env >nul 2>&1
if %errorlevel% equ 0 (
    echo [*] Phat hien cau hinh Cloudflare Tunnel! He thong se kich hoat ket noi ten mien hitaka.com.vn...
    set TUNNEL_FLAG=--profile tunnel
)

:: 4. Khoi chay he thong
echo [*] Dang khoi chay containers (PostgreSQL, .NET API, Web Client, Admin, Nginx)...
echo.
docker compose %TUNNEL_FLAG% up -d --build

if %errorlevel% equ 0 (
    echo.
    echo ===================================================
    echo             KHOI CHAY THANH CONG!
    echo ===================================================
    echo  - Website Khach Hang:  http://localhost
    echo  - Trang Quan Tri Admin: http://localhost:8080
    echo  - Swagger API:          http://localhost/swagger
    if defined TUNNEL_FLAG (
        echo  - Domain Cong Khai:     https://hitaka.com.vn
        echo  - Domain Admin:         https://admin.hitaka.com.vn
    )
    echo ===================================================
    echo.
    echo Dang mo trinh duyet...
    timeout /t 2 >nul
    start http://localhost
    start http://localhost:8080
) else (
    echo.
    echo [!] Co loi xay ra khi khoi chay. Hay kiem tra lai Docker Desktop!
)

echo.
echo Nhan phim bat ky de dong cua so nay...
pause >nul
