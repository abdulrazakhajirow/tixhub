@echo off
REM TixHub: full setup + tests on Windows. Double-click this file.
REM Every result is saved to setup-log.txt in this folder.
cd /d "%~dp0"
set LOG=%~dp0setup-log.txt
echo TixHub setup and test log > "%LOG%"
echo Started %date% %time% >> "%LOG%"
echo === TixHub setup and test ===

echo [1/8] Checking Node.js...
node -v >> "%LOG%" 2>&1 || (echo Node.js not found. & echo FAIL: Node.js not found >> "%LOG%" & pause & exit /b 1)
call npm -v >> "%LOG%" 2>&1

set PSQL=psql
where psql >nul 2>nul || for /d %%v in ("C:\Program Files\PostgreSQL\*") do set PSQL="%%v\bin\psql.exe"
echo PSQL=%PSQL% >> "%LOG%"

REM If the tixhub database already exists (e.g. created in pgAdmin), skip the postgres password step.
set PGPASSWORD=tixhub123
%PSQL% -U tixhub -h localhost -d tixhub -c "SELECT 1" >nul 2>nul
set DBEXISTS=%errorlevel%
set PGPASSWORD=
if "%DBEXISTS%"=="0" (echo [2/8] Database tixhub already exists - skipping password step. & echo OK: database already exists >> "%LOG%" & goto dbready)
echo [2/8] Creating database. Type your PostgreSQL "postgres" password and press Enter:
%PSQL% -U postgres -h localhost -v ON_ERROR_STOP=1 -f server\scripts\create-db.sql
if errorlevel 1 (echo FAIL: could not create database - wrong password or PostgreSQL not running >> "%LOG%" & echo Could not create the database. Check the password and run again. & pause & exit /b 1)
echo OK: database ready >> "%LOG%"
:dbready

cd server
if not exist .env copy .env.example .env >nul
echo [3/8] Installing backend packages...
echo ===== npm install (server) >> "%LOG%"
call npm install --no-audit --no-fund >> "%LOG%" 2>&1 || goto fail
echo [4/8] Creating tables...
echo ===== db:migrate >> "%LOG%"
call npm run db:migrate >> "%LOG%" 2>&1 || goto fail
echo [5/8] Loading demo data...
echo ===== db:seed >> "%LOG%"
call npm run db:seed >> "%LOG%" 2>&1 || goto fail
echo ===== db:check >> "%LOG%"
call npm run db:check >> "%LOG%" 2>&1 || goto fail
echo [6/8] Running API tests...
echo ===== npm test >> "%LOG%"
call npm test >> "%LOG%" 2>&1
echo ===== db:seed (reset after tests) >> "%LOG%"
call npm run db:seed >> "%LOG%" 2>&1
cd ..

echo [7/8] Installing frontend packages...
echo ===== npm install (frontend) >> "%LOG%"
call npm install --no-audit --no-fund >> "%LOG%" 2>&1 || goto fail
echo ===== vite build >> "%LOG%"
call npx vite build >> "%LOG%" 2>&1

echo [8/8] Starting TixHub...
echo ===== DONE %date% %time% >> "%LOG%"
start "TixHub API (keep open)" cmd /k "cd /d "%~dp0server" && npm run dev"
timeout /t 4 >nul
start "TixHub Website (keep open)" cmd /k "cd /d "%~dp0" && npm run dev"
timeout /t 5 >nul
start http://localhost:5173
echo.
echo Setup finished. Two windows are running the API and website - keep them open.
echo Results are in setup-log.txt
pause
exit /b 0

:fail
echo FAILED - see setup-log.txt
echo ===== FAILED %date% %time% >> "%LOG%"
pause
exit /b 1
