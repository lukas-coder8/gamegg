@echo off
chcp 65001 >nul
title Как мама
set "GAME=%LOCALAPPDATA%\Programs\gamegg\gamegg.exe"
if not exist "%GAME%" (
    echo.
    echo Игра ещё не установлена.
    echo Сначала запусти Lohmaty-podryv-setup.exe, потом этот файл.
    echo.
    pause
    exit /b
)
start "" "%GAME%" --kak-mama
exit
