@echo off
title BrokerOnBoard Microservices Launcher
echo =====================================================
echo   BrokerOnBoard Microservices Launcher
echo =====================================================
echo.

:: ---- Kill existing processes on microservice ports ----
echo [STEP 1] Killing existing processes on ports 9100 9101 9102 9103 9104 9105 5173 ...
for %%P in (9100 9101 9102 9103 9104 9105 5173) do (
    for /f "tokens=5" %%A in ('netstat -ano 2^>nul ^| findstr ":%%P "') do (
        if not "%%A"=="0" (
            echo   Killing PID %%A on port %%P
            taskkill /F /PID %%A >nul 2>&1
        )
    )
)
timeout /t 2 /nobreak >nul
echo   Done.
echo.

:: ---- Start Eureka Server (must be first) ----
echo [STEP 2] Starting Eureka Server on port 9100 ...
start "Eureka-9100" cmd /k "cd /d %~dp0eureka-server && mvn spring-boot:run"
echo   Waiting 20s for Eureka to be ready...
timeout /t 20 /nobreak >nul
echo.

:: ---- Start API Gateway ----
echo [STEP 3] Starting API Gateway on port 9101 ...
start "Gateway-9101" cmd /k "cd /d %~dp0api-gateway && mvn spring-boot:run"
timeout /t 8 /nobreak >nul
echo.

:: ---- Start Auth Service ----
echo [STEP 4] Starting Auth Service on port 9102 ...
start "AuthService-9102" cmd /k "cd /d %~dp0auth-service && mvn spring-boot:run"
timeout /t 8 /nobreak >nul
echo.

:: ---- Start Applicant Service ----
echo [STEP 5] Starting Applicant Service on port 9103 ...
start "ApplicantService-9103" cmd /k "cd /d %~dp0applicant-service && mvn spring-boot:run"
timeout /t 8 /nobreak >nul
echo.

:: ---- Start Ops Service ----
echo [STEP 6] Starting Ops Service on port 9104 ...
start "OpsService-9104" cmd /k "cd /d %~dp0ops-service && mvn spring-boot:run"
timeout /t 8 /nobreak >nul
echo.

:: ---- Start Notification Service ----
echo [STEP 7] Starting Notification Service on port 9105 ...
start "NotificationService-9105" cmd /k "cd /d %~dp0notification-service && mvn spring-boot:run"
timeout /t 5 /nobreak >nul
echo.

:: ---- Start Frontend ----
echo [STEP 8] Starting Frontend on port 5173 ...
start "Frontend-5173" cmd /k "cd /d C:\Users\2478815\BrokerOnBoard-Frontend && npm run dev"
echo.

echo =====================================================
echo   All services launched!
echo =====================================================
echo.
echo   Eureka Dashboard    : http://localhost:9100
echo   API Gateway         : http://localhost:9101
echo   Auth Service        : http://localhost:9102
echo   Applicant Service   : http://localhost:9103
echo   Ops Service         : http://localhost:9104
echo   Notification Service: http://localhost:9105
echo   Frontend            : http://localhost:5173
echo =====================================================
echo.
pause
