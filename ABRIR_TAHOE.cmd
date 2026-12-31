@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
 echo Necesitas Node.js para abrir Tahoe como sitio local.
 echo Descarga Node.js desde https://nodejs.org/
 pause
 exit /b 1
)
node preview-local.cjs
pause
