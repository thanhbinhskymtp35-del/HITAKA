@echo off
chcp 65001 >nul
title HITAKA - Xem Logs Thoi Gian Thuc

echo ===================================================
echo     DANG THEO DOI LOGS HE THONG (Ctrl+C de thoat)
echo ===================================================
echo.
docker compose logs -f
