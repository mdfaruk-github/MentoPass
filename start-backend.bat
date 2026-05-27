@echo off
title MentoPass Backend (port 8001)
taskkill /F /IM php.exe >nul 2>&1
timeout /t 2 /nobreak >nul
cd /d "d:\AI-DLC\MentoPass\mentopass-backend"
echo Starting Laravel on port 8001...
"C:\Users\USER\AppData\Local\Microsoft\WinGet\Packages\PHP.PHP.8.3_Microsoft.Winget.Source_8wekyb3d8bbwe\php.exe" artisan serve --host=127.0.0.1 --port=8001
pause
