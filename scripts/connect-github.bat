@echo off
set REMOTE_URL=%1
if "%REMOTE_URL%"=="" (
  echo Usage: scripts\connect-github.bat https://github.com/USERNAME/REPO.git
  exit /b 1
)

git branch -M main
git remote get-url origin >nul 2>nul
if %errorlevel%==0 (
  git remote set-url origin %REMOTE_URL%
) else (
  git remote add origin %REMOTE_URL%
)

git add .
git commit -m "prepare LeseWelt 3D GitHub Pro"
git push -u origin main
