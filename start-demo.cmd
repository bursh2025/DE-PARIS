@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Install Node.js 24 LTS to run the local demo.
  pause
  exit /b 1
)
if not exist "out\index.html" (
  if not exist "node_modules\next" (
    call npm.cmd ci
    if errorlevel 1 goto failed
  )
  call npm.cmd run build:pages
  if errorlevel 1 goto failed
)
node scripts\preview.mjs --open
if errorlevel 1 goto failed
exit /b 0
:failed
echo The local demo could not start. See the message above.
pause
exit /b 1
