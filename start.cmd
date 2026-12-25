@echo off
cd /d "%~dp0frontend" || exit /b 1
call npm.cmd run build || exit /b 1
cd /d "%~dp0backend" || exit /b 1
venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8002
