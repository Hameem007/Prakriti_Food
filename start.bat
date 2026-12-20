@echo off
setlocal EnableExtensions EnableDelayedExpansion
title Prakriti - Start
cd /d "%~dp0"

echo ============================================
echo   Prakriti - starting store
echo   Frontend: http://localhost:3002
echo   Backend : http://localhost:8002/docs
echo ============================================
echo.

REM ---------- Check Python ----------
set "PYTHON="
py -3 -c "import sys; raise SystemExit(0 if sys.version_info >= (3, 11) else 1)" >nul 2>nul && set "PYTHON=py -3"
if not defined PYTHON (
  python -c "import sys; raise SystemExit(0 if sys.version_info >= (3, 11) else 1)" >nul 2>nul && set "PYTHON=python"
)
if not defined PYTHON (
  echo [ERROR] Python not found.
  echo Install Python 3.11+ from https://www.python.org/downloads/
  echo IMPORTANT: tick "Add python.exe to PATH" during install.
  echo.
  pause
  exit /b 1
)

REM ---------- Check Node ----------
where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js not found.
  echo Install Node.js 20+ LTS from https://nodejs.org/
  echo.
  pause
  exit /b 1
)
where npm >nul 2>nul
if errorlevel 1 (
  echo [ERROR] npm not found. Reinstall Node.js from https://nodejs.org/
  pause
  exit /b 1
)
node -e "process.exit(parseInt(process.versions.node, 10) >= 20 ? 0 : 1)" >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js 20+ is required. Install the LTS version from https://nodejs.org/
  pause
  exit /b 1
)

REM ---------- Already running? ----------
netstat -ano | findstr /R /C:":8002 .*LISTENING" >nul 2>nul
if not errorlevel 1 echo [note] Port 8002 is already in use - backend may already be running.
netstat -ano | findstr /R /C:":3002 .*LISTENING" >nul 2>nul
if not errorlevel 1 echo [note] Port 3002 is already in use - frontend may already be running.

REM ---------- Backend setup (first run only) ----------
echo.
echo [1/4] Backend setup...
if not exist "backend\.venv\Scripts\python.exe" (
  echo   Creating Python virtual environment...
  %PYTHON% -m venv "backend\.venv"
  if errorlevel 1 ( echo [ERROR] Could not create venv. & pause & exit /b 1 )
)
if not exist "backend\.venv\.installed" (
  echo   Installing Python packages - first run, please wait...
  "backend\.venv\Scripts\python.exe" -m pip install --upgrade pip
  if errorlevel 1 echo   [note] pip upgrade failed - continuing with the bundled pip.
  "backend\.venv\Scripts\python.exe" -m pip install -r "backend\requirements.txt"
  if errorlevel 1 ( echo [ERROR] pip install failed. Check internet and run start.bat again. & pause & exit /b 1 )
  echo done> "backend\.venv\.installed"
)
if not exist "backend\.env" (
  if exist "backend\.env.example" copy /Y "backend\.env.example" "backend\.env" >nul
  echo   Created backend\.env - set a real JWT_SECRET before going live.
)
set "NEED_SEED="
if not exist "backend\prakriti.db" set "NEED_SEED=1"
if not exist "backend\.seeded" set "NEED_SEED=1"
if defined NEED_SEED (
  echo   Seeding database - 112 products, 306 variants, 15 categories, blog, Hakim, settings...
  pushd backend
  ".venv\Scripts\python.exe" -m app.seed
  set "RC=!ERRORLEVEL!"
  popd
  if not "!RC!"=="0" ( echo [ERROR] Database seed failed. Fix the error above and run start.bat again. & pause & exit /b 1 )
  echo done> "backend\.seeded"
)

REM ---------- Frontend setup (first run only) ----------
echo.
echo [2/4] Frontend setup...
if not exist "frontend\.env.local" (
  if exist "frontend\.env.local.example" copy /Y "frontend\.env.local.example" "frontend\.env.local" >nul
)
if not exist "frontend\node_modules\.prakriti-food-installed" (
  echo   Installing npm packages - first run, this can take a few minutes...
  pushd frontend
  call npm install
  set "RC=!ERRORLEVEL!"
  popd
  if not "!RC!"=="0" ( echo [ERROR] npm install failed. Check internet and run start.bat again. & pause & exit /b 1 )
  echo done> "frontend\node_modules\.prakriti-food-installed"
)

REM ---------- Start servers ----------
echo.
echo [3/4] Starting backend and frontend in two windows...
echo       Keep those two windows open. Use stop.bat to stop everything.
start "Prakriti Backend" /D "%~dp0backend" cmd /k ".venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8002"
start "Prakriti Frontend" /D "%~dp0frontend" cmd /k "npm run dev"

echo.
echo [4/4] Waiting for the store to come up...
set /a TRIES=0
:waitloop
set /a TRIES+=1
powershell -NoProfile -Command "try { Invoke-WebRequest -UseBasicParsing -TimeoutSec 2 http://localhost:3002 | Out-Null; exit 0 } catch { exit 1 }" >nul 2>nul
if not errorlevel 1 goto ready
if %TRIES% GEQ 60 goto timeout
timeout /t 2 /nobreak >nul
goto waitloop

:ready
echo.
echo   Store is ready:  http://localhost:3002
echo   Admin:           http://localhost:3002/admin
echo   API docs:        http://localhost:8002/docs
echo   Demo logins are in README.md - change them before going live.
start "" "http://localhost:3002"
goto end

:timeout
echo.
echo   Still starting. Check the two server windows for errors,
echo   then open http://localhost:3002 yourself.

:end
echo.
echo To stop everything, double-click stop.bat
timeout /t 5 /nobreak >nul
endlocal
