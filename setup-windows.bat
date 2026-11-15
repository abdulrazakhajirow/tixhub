@echo off
REM TixHub one-click setup for Windows. Double-click this file.
cd /d "%~dp0"
echo === TixHub setup ===

where node >nul 2>nul || (echo Node.js is not installed. Install the LTS version from https://nodejs.org and run this again. & pause & exit /b 1)

set PSQL=psql
where psql >nul 2>nul || for /d %%v in ("C:\Program Files\PostgreSQL\*") do set PSQL="%%v\bin\psql.exe"

echo Creating database (enter your PostgreSQL 'postgres' password if asked)...
%PSQL% -U postgres -h localhost -c "CREATE USER tixhub WITH PASSWORD 'tixhub123' CREATEDB;" 2>nul
%PSQL% -U postgres -h localhost -c "CREATE DATABASE tixhub OWNER tixhub;" 2>nul

cd server
if not exist .env copy .env.example .env
call npm install || (pause & exit /b 1)
call npm run db:migrate || (pause & exit /b 1)
call npm run db:seed || (pause & exit /b 1)
call npm run db:check
cd ..
call npm install || (pause & exit /b 1)

echo.
echo === Setup complete. Starting TixHub... ===
echo Open http://localhost:5173  (login: buyer@tixhub.test / Password123)
start "TixHub API" cmd /k "cd server && npm run dev"
timeout /t 4 >nul
start http://localhost:5173
call npm run dev
