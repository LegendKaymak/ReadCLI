@echo off
where node.exe >nul 2>&1
if errorlevel 1 (
  echo Node.js 18+ gerekli. https://nodejs.org/
  pause
  exit /b 1
)
node "%~dp0readcli.js" %*
if errorlevel 1 pause
