@echo off
cd /d "%~dp0"
where java >nul 2>nul || (echo Java JDK 21 is required.& pause & exit /b 1)
where mvn >nul 2>nul || (echo Maven 3.9+ is required and must be in PATH.& pause & exit /b 1)
mvn spring-boot:run
pause
