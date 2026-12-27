@echo off
cd /d "%~dp0"
title Alder Road - TikTok chat
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. It is free. Opening the download page now.
  echo Install it, then open this file again.
  start "" https://nodejs.org/en/download
  pause
  exit /b 1
)
if not exist node_modules\tiktok-live-connector (
  echo Setting up. This happens once and takes a minute.
  call npm ci --omit=dev --no-audit --no-fund
  if errorlevel 1 (
    echo Setting up did not work. Check the internet connection and open this file again.
    pause
    exit /b 1
  )
)
node live.mjs %*
pause
