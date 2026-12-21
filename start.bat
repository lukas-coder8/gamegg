@echo off
rem Запуск игры: проверка обновлений на GitHub, самообновление и старт.
chcp 65001 >nul
setlocal

rem Запускаемся из копии во временной папке: git pull может перезаписать
rem этот самый файл, а cmd читает .bat построчно прямо во время работы.
if /i not "%~1"=="--copy" (
    copy /y "%~f0" "%TEMP%\gamegg_start.bat" >nul
    "%TEMP%\gamegg_start.bat" --copy "%~dp0"
    exit /b
)

cd /d "%~2"
title Gamegg

rem --- 1. Проверка обновлений ---
where git >nul 2>nul
if errorlevel 1 (
    echo Git не найден, пропускаю проверку обновлений.
    goto deps
)

echo Проверяю обновления...
git fetch --quiet 2>nul
if errorlevel 1 (
    echo Нет связи с GitHub, запускаю текущую версию.
    goto deps
)

rem Подстраховка для редактора уровней: если есть неотправленные коммиты
rem (уровни сохранялись без интернета) — сначала забираем новое и отправляем.
set "AHEAD=0"
for /f %%i in ('git rev-list --count "@{u}..HEAD" 2^>nul') do set "AHEAD=%%i"
if "%AHEAD%"=="0" goto compare
echo Отправляю на GitHub неотправленные уровни...
set "BEFORE="
for /f %%i in ('git rev-parse HEAD 2^>nul') do set "BEFORE=%%i"
git pull --no-rebase --no-edit --quiet
if errorlevel 1 git merge --abort 2>nul
git push --quiet
if errorlevel 1 echo Не удалось отправить, попробую при следующем запуске.
set "AFTER="
for /f %%i in ('git rev-parse HEAD 2^>nul') do set "AFTER=%%i"
if not "%BEFORE%"=="%AFTER%" set "UPDATED=1"

:compare
set "LOCAL="
set "REMOTE="
for /f %%i in ('git rev-parse HEAD 2^>nul') do set "LOCAL=%%i"
for /f %%i in ('git rev-parse "@{u}" 2^>nul') do set "REMOTE=%%i"

if not defined REMOTE (
    echo У ветки нет связи с GitHub, пропускаю обновление.
    goto deps
)
if "%LOCAL%"=="%REMOTE%" (
    echo Установлена последняя версия.
    goto deps
)

git merge-base --is-ancestor HEAD "@{u}"
if errorlevel 1 (
    echo Локальная версия новее или отличается от GitHub, обновление пропущено.
    goto deps
)

echo Нашлось обновление, скачиваю...
git pull --ff-only --quiet
if not errorlevel 1 goto pulled
git diff --quiet -- src/levels/levels.js src/levels/chernoviki.json
if not errorlevel 1 (
    echo Не удалось обновиться ^(возможно, есть локальные изменения^). Запускаю как есть.
    goto deps
)
echo Есть неотправленные уровни, сохраняю их и объединяю с обновлением...
git commit --quiet -m "Редактор: неотправленные уровни (при запуске)" -- src/levels/levels.js src/levels/chernoviki.json
git pull --no-rebase --no-edit --quiet
if errorlevel 1 (
    git merge --abort 2>nul
    echo Не удалось объединить с обновлением, уровни сохранены. Запускаю как есть.
    goto deps
)
git push --quiet
:pulled
echo Игра обновлена!
set "UPDATED=1"

rem --- 2. Зависимости ---
:deps
where npm >nul 2>nul
if errorlevel 1 (
    echo.
    echo Не найден Node.js. Установи его с https://nodejs.org ^(версия LTS^),
    echo потом запусти start.bat ещё раз.
    pause
    exit /b 1
)

rem path.txt появляется, только когда Electron скачан полностью
if not exist "node_modules\electron\path.txt" set "UPDATED=1"
if defined UPDATED (
    echo Устанавливаю зависимости, это бывает один раз после обновления...
    call npm install --no-audit --no-fund
    if errorlevel 1 (
        echo Не удалось установить зависимости.
        pause
        exit /b 1
    )
)

rem --- 3. Запуск ---
echo Запускаю игру...
rem Игра запускается отдельным окном, а консоль сразу закрывается.
start "" "node_modules\electron\dist\electron.exe" .
endlocal
exit
