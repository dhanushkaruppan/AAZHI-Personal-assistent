@echo off
title AAZHI - production

echo ============================================================
echo  AAZHI - building and starting the complete project
echo  UI:  http://localhost:3000/
echo  API: http://localhost:3000/api/health
echo ============================================================
echo.

cd /d "%~dp0backend"

echo Stopping any process on port 3000...
for /f "tokens=5" %%p in ('netstat -ano ^| findstr ":3000" ^| findstr "LISTENING"') do taskkill /F /PID %%p >nul 2>&1

echo Syncing frontend\ into public\aazhi and building...
call npm run build
if errorlevel 1 (
  echo Build failed. See the output above.
  pause
  exit /b 1
)

echo Starting production server...
start "" "http://localhost:3000/"
call npm start
pause