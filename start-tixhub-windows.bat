@echo off
REM Start TixHub (use this every day after the first setup). Double-click this file.
cd /d "%~dp0"
start "TixHub API (keep open)" cmd /k "cd /d "%~dp0server" && npm run dev"
timeout /t 4 >nul
start "TixHub Website (keep open)" cmd /k "cd /d "%~dp0" && npm run dev"
timeout /t 5 >nul
start http://localhost:5173
echo TixHub is starting. Keep the two black windows open while you use it.
timeout /t 5 >nul
