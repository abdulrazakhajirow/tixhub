@echo off
REM Apply a TixHub update: installs new packages and updates the database tables.
REM Close the TixHub black windows first, then double-click this file.
cd /d "%~dp0"
set LOG=%~dp0update-log.txt
echo TixHub update log > "%LOG%"
echo Started %date% %time% >> "%LOG%"
echo === TixHub update ===
cd server
echo [1/4] Installing backend packages...
echo ===== npm install (server) >> "%LOG%"
call npm install --no-audit --no-fund >> "%LOG%" 2>&1 || goto fail
echo [2/4] Updating database tables...
echo ===== db:migrate >> "%LOG%"
call npm run db:migrate >> "%LOG%" 2>&1 || goto fail
echo [3/4] Running tests on fresh demo data...
echo ===== db:seed (fresh data for tests) >> "%LOG%"
call npm run db:seed >> "%LOG%" 2>&1
echo ===== npm test >> "%LOG%"
call npm test >> "%LOG%" 2>&1
echo ===== db:seed (clean demo data) >> "%LOG%"
call npm run db:seed >> "%LOG%" 2>&1
echo ===== db:check >> "%LOG%"
call npm run db:check >> "%LOG%" 2>&1
cd ..
echo [4/4] Installing frontend packages...
echo ===== npm install (frontend) >> "%LOG%"
call npm install --no-audit --no-fund >> "%LOG%" 2>&1 || goto fail
echo ===== DONE %date% %time% >> "%LOG%"
echo Update finished. Starting TixHub...
call "%~dp0start-tixhub-windows.bat"
exit /b 0

:fail
echo FAILED - see update-log.txt
echo ===== FAILED %date% %time% >> "%LOG%"
pause
exit /b 1
