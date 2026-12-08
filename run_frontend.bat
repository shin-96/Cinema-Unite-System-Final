@echo off
title Galaxy Cinema - Frontend Server (Port 5173)
cd /d "%~dp0source-code\galaxy-cinema-hub-main"
echo ========================================================
echo   Starting Galaxy Cinema Frontend (Vite)...
echo   URL: http://localhost:5173
echo ========================================================
npm run dev
pause
