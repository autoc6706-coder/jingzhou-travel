@echo off
REM ============================================================
REM  Jingzhou Travel - one-port production start (Windows)
REM  Express serves the built SPA + API on a single port.
REM  Usage: scripts\start.cmd        (default port 3000)
REM         set PORT=8080 && scripts\start.cmd
REM ============================================================
setlocal
cd /d "%~dp0.."
if "%PORT%"=="" set PORT=3000

if not exist "server\node_modules" (
  echo ==^> Installing backend dependencies...
  pushd server
  call npm install --omit=dev --registry=https://registry.npmmirror.com
  popd
)

echo ==^> Starting on http://localhost:%PORT%   ^(LAN: http://^<your-ip^>:%PORT%^)
set PORT=%PORT%
node server\app.js
endlocal
