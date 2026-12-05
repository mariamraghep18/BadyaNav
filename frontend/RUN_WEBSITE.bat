@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js 22.22.2 or newer is required.& pause & exit /b 1)
if not exist node_modules npm ci
npm run dev -- --host 127.0.0.1
pause
