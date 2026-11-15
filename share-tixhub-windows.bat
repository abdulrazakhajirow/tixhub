@echo off
REM Share TixHub with friends through a temporary public link (Cloudflare Tunnel).
REM Close any other TixHub black windows first, then double-click this file.
REM The link works only while this computer is on and the 3 black windows stay open.
cd /d "%~dp0"
echo === Sharing TixHub ===
if not exist "tools\cloudflared.exe" (echo tools\cloudflared.exe is missing. & pause & exit /b 1)

echo [1/4] Updating database tables...
cd server
call npm run db:migrate > "%~dp0share-setup-log.txt" 2>&1
cd ..
echo [2/4] Building the website...
call npx vite build >> "%~dp0share-setup-log.txt" 2>&1 || (echo Build failed - see share-setup-log.txt & pause & exit /b 1)

echo [3/4] Starting the API and the website...
start "TixHub API (keep open)" cmd /k "cd /d "%~dp0server" && npm start"
timeout /t 3 >nul
start "TixHub Public Website (keep open)" cmd /k "cd /d "%~dp0" && npx vite preview"
timeout /t 3 >nul

echo [4/4] Creating the public link...
if exist "%~dp0share-log.txt" del "%~dp0share-log.txt"
start "TixHub Public Link (keep open)" cmd /k ""%~dp0tools\cloudflared.exe" tunnel --no-autoupdate --url http://localhost:4173 2> "%~dp0share-log.txt""

powershell -NoProfile -ExecutionPolicy Bypass -Command "$log = '%~dp0share-log.txt'; for ($i = 0; $i -lt 90; $i++) { if (Test-Path $log) { $m = Select-String -Path $log -Pattern 'https://[a-z0-9-]+\.trycloudflare\.com' | Select-Object -First 1; if ($m) { $url = $m.Matches[0].Value; Set-Content -Path '%~dp0share-link.txt' -Value $url; Set-Clipboard -Value $url; Write-Host ''; Write-Host '======================================================'; Write-Host (' PUBLIC LINK: ' + $url); Write-Host (' Feedback form: ' + $url + '/feedback'); Write-Host ' (copied - paste it to your friends)'; Write-Host '======================================================'; Start-Sleep 8; Start-Process $url; exit 0 } }; Start-Sleep 1 }; Write-Host 'Could not create the link. Check your internet and see share-log.txt'; exit 1"
echo.
echo Keep the 3 black windows open while friends are testing.
echo To stop sharing, close them.
pause
