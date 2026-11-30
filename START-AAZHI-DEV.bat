@echo off
title AAZHI - development

echo 1/2  Backend (Next.js dev) on http://localhost:3000
start "aazhi-backend" cmd /c "cd /d "%~dp0backend" && npm run dev"

echo Waiting for the backend...
timeout /t 12 >nul

echo 2/2  Legacy static preview on http://127.0.0.1:4174
start "aazhi-ui" cmd /c "cd /d "%~dp0frontend" && python -m http.server 4174 --bind 127.0.0.1"

timeout /t 3 >nul
start "" "http://127.0.0.1:4174/#/signin"
echo Done.
pause