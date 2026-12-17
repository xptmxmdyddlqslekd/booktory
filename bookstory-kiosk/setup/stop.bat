@echo off
taskkill /fi "WINDOWTITLE eq bookstory-kiosk" /f >nul 2>&1
powershell -NoProfile -Command "Get-CimInstance Win32_Process -Filter \"Name='cmd.exe'\" | Where-Object { $_.CommandLine -like '*bookstory\kiosk.bat*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }"
taskkill /im AutoHotkey64.exe /f >nul 2>&1
taskkill /im chrome.exe /f >nul 2>&1
