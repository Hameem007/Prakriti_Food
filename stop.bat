@echo off
setlocal EnableExtensions
title Prakriti - Stop
cd /d "%~dp0"

echo ============================================
echo   Prakriti - stopping store
echo ============================================
echo.

REM Stop whatever is listening on the store ports (3002 frontend, 8002 backend),
REM plus the two titled server windows started by start.bat.
for %%P in (3002 8002) do (
  set "FOUND="
  for /f "tokens=5" %%A in ('netstat -ano ^| findstr /R /C:":%%P .*LISTENING"') do (
    if not "%%A"=="0" (
      echo Stopping process %%A on port %%P ...
      taskkill /PID %%A /T /F >nul 2>nul
      set "FOUND=1"
    )
  )
)

taskkill /FI "WINDOWTITLE eq Prakriti Backend*" /T /F >nul 2>nul
taskkill /FI "WINDOWTITLE eq Prakriti Frontend*" /T /F >nul 2>nul

timeout /t 2 /nobreak >nul

set "STILL="
netstat -ano | findstr /R /C:":3002 .*LISTENING" >nul 2>nul && set "STILL=3002"
netstat -ano | findstr /R /C:":8002 .*LISTENING" >nul 2>nul && set "STILL=%STILL% 8002"

echo.
if defined STILL (
  echo [note] Something is still listening on:%STILL%
  echo It may be another app, not Prakriti. Check the server windows.
) else (
  echo Done. Frontend and backend are stopped.
  echo Your database and settings are safe - start again any time with start.bat
)
echo.
timeout /t 4 /nobreak >nul
endlocal
