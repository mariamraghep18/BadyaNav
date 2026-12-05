@echo off
setlocal
cd /d "%~dp0"
where java >nul 2>nul || (echo [ERROR] Java is not installed. Install JDK 21 first.& pause & exit /b 1)
where mvn >nul 2>nul || (echo [ERROR] Maven is not installed or not in PATH. Install Maven 3.9+ first.& pause & exit /b 1)
where node >nul 2>nul || (echo [ERROR] Node.js is not installed. Install Node.js 22.22.2 or newer.& pause & exit /b 1)
where npm >nul 2>nul || (echo [ERROR] npm is not available.& pause & exit /b 1)
start "BADYNAV API - Spring Boot" /D "%~dp0backend" cmd /k "mvn spring-boot:run"
start "BADYNAV Website - Vite" /D "%~dp0frontend" cmd /k "if not exist node_modules (echo Installing frontend packages... && npm ci) && npm run dev -- --host 127.0.0.1"
echo.
echo BADYNAV startup commands launched.
echo API:     http://localhost:8080/api/v1/health
echo Website: http://localhost:5173
echo Keep both terminal windows open while using the project.
echo First frontend startup may take several minutes while npm downloads packages.
pause
