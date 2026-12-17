@echo off
set CHROME=C:\Program Files\Google\Chrome\Application\chrome.exe
if not exist "%CHROME%" set CHROME=C:\Program Files (x86)\Google\Chrome\Application\chrome.exe
"%CHROME%" --user-data-dir=C:\bookstory\profile --no-first-run "chrome://extensions"
