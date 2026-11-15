@echo off
REM Reset the TixHub database to the clean demo data (removes test orders/accounts). Double-click this file.
cd /d "%~dp0server"
echo Resetting TixHub demo data...
call npm run db:seed
call npm run db:check
echo.
echo Done. Refresh the website. Demo logins: buyer@tixhub.test / demo@tixhub.test  (password Password123)
pause
