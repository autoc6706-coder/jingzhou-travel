@echo off
REM ============================================================
REM  Jingzhou Travel Platform - stop local services
REM  Frees ports 5173 (frontend) and 3000 (backend)
REM ============================================================
setlocal enabledelayedexpansion

for /f "tokens=5" %%p in ('netstat -ano ^| findstr ":5173" ^| findstr "LISTENING"') do (
  echo stopping PID %%p  ^(port 5173^)
  taskkill /PID %%p /F /T >nul 2>&1
)
for /f "tokens=5" %%p in ('netstat -ano ^| findstr ":3000" ^| findstr "LISTENING"') do (
  echo stopping PID %%p  ^(port 3000^)
  taskkill /PID %%p /F /T >nul 2>&1
)

echo done.
