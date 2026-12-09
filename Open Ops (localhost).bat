@echo off
rem Charmiss Ops - open through http://localhost:8782 (own browser storage, not shared with other double-clicked files)
rem Keep the small "Charmiss Ops server" window open while you use the app; close it to stop.
cd /d "%~dp0"
start "Charmiss Ops server - close to stop" /min python -m http.server 8782 --bind 127.0.0.1
timeout /t 2 /nobreak >nul
start "" "http://localhost:8782/index.html"
