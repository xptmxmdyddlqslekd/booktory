@echo off
title bookstory-kiosk
rem bookstory kiosk (web version)
set CHROME=C:\Program Files\Google\Chrome\Application\chrome.exe
if not exist "%CHROME%" set CHROME=C:\Program Files (x86)\Google\Chrome\Application\chrome.exe
set URL=https://xptmxmdyddlqslekd.github.io/booktory/bookstory-kiosk/
set STOPFLAG=%USERPROFILE%\Downloads\bookstory-stop*.txt
del /q "%STOPFLAG%" >nul 2>&1
rem block Alt+Tab etc. (only if C:\bookstory\ahk\AutoHotkey64.exe exists)
if exist "C:\bookstory\ahk\AutoHotkey64.exe" start "" "C:\bookstory\ahk\AutoHotkey64.exe" "C:\bookstory\keyblock.ahk"
:loop
"%CHROME%" --kiosk --user-data-dir=C:\bookstory\profile --no-first-run --no-default-browser-check --disable-pinch --overscroll-history-navigation=0 --disable-session-crashed-bubble --disable-background-mode --noerrdialogs --disable-features=Translate --kiosk-printing "%URL%"
if exist "%STOPFLAG%" (
  del /q "%STOPFLAG%" >nul 2>&1
  taskkill /im AutoHotkey64.exe /f >nul 2>&1
  exit
)
timeout /t 2 /nobreak >nul
goto loop
