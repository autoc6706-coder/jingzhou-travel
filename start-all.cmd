@echo off
REM ============================================================
REM  Jingzhou Travel Platform - one-click local start
REM  Frontend (Vite)   : http://localhost:5173
REM  Backend (Express) : http://localhost:3000
REM  Delegates to launch.js (spawns detached processes)
REM ============================================================
cd /d "%~dp0"
node launch.js
echo.
echo Press any key to close this window (services keep running)...
pause >nul
