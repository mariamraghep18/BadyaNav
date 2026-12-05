@echo off
setlocal
cd /d "%~dp0"
where java >nul 2>nul || (echo [ERROR] Java JDK 21 is not installed or not in PATH.& pause & exit /b 1)
where mvn >nul 2>nul || (echo [ERROR] Apache Maven 3.9+ is not installed or not in PATH.& pause & exit /b 1)
where node >nul 2>nul || (echo [ERROR] Node.js is not installed.& pause & exit /b 1)
where npm >nul 2>nul || (echo [ERROR] npm is not available.& pause & exit /b 1)
start "BADYNAV API - Spring Boot" /D "%~dp0backend" cmd /k "mvn spring-boot:run"
start "BADYNAV Website - Vite" /D "%~dp0" cmd /k "if not exist node_modules (echo Installing frontend packages... && npm ci) && set VITE_API_BASE_URL=http://localhost:8080/api/v1&& npm run dev -- --host 127.0.0.1"
echo.
echo BADYNAV startup commands launched.
echo API Health: http://localhost:8080/api/v1/health
echo Website:    http://localhost:5173
pause
