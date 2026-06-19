@echo off
title Mascolo Quimicos - Servidor Local
echo ========================================================
echo         Iniciando Mascolo Quimicos (Modo Offline)
echo ========================================================
echo.
echo No cierre esta ventana negra. Es el motor del sistema.
echo El sistema se abrira en su navegador en unos segundos...
echo.
cd backend
start http://localhost:3000
..\node.exe dist/index.js
pause
