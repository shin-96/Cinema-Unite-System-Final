@echo off
title Galaxy Cinema - Backend Server (Port 8000)
cd /d "%~dp0backend"
echo ========================================================
echo   Starting Galaxy Cinema Backend API with router.php...
echo   URL: http://localhost:8000
echo ========================================================
php -S localhost:8000 router.php
pause
