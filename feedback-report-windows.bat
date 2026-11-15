@echo off
REM Creates feedback-report.txt and feedback-results.csv (open in Excel) from the friends feedback.
cd /d "%~dp0server"
call npm run feedback:report > "%~dp0feedback-report.txt" 2>&1
type "%~dp0feedback-report.txt"
echo.
echo Saved feedback-report.txt and feedback-results.csv in the project folder.
pause
