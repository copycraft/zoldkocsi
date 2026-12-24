@echo off
setlocal enabledelayedexpansion
rem ---------------------------------------------------------------------------
rem  Elinditja a szerkesztot ezen a gepen, es megnyitja a bongeszoben.
rem
rem  A Docker mar NEM kell hozza. Az adatbazis egyetlen SQLite-fajl a
rem  cms\adat mappaban; korabban ehhez egy kulon Postgres-kontenert kellett
rem  elinditani es megvarni, amig fogad kapcsolatot. Egy szerkesztohoz az
rem  folosleges volt.
rem
rem  Az oldal a neten ettol fuggetlenul megy: azt a Threadripper szolgalja ki.
rem  Ez a szerkeszto csak az IRASHOZ kell.
rem ---------------------------------------------------------------------------
title Zoldkocsi - inditas
set "PROJ=C:\Users\vasta\Documents\PROJECTS\zoldkocsi"
rem A szerkeszto helyben a 3001-en fut. A konteneren a Threedify adja a PORT-ot.
set PORT=3001

cd /d "%PROJ%"

echo.
echo   ZOLDKOCSI - inditas
echo.

if not exist "%PROJ%\cms\.next" (
  echo   1/2  szerkeszto epitese ^(elso alkalommal par perc^)
  pushd "%PROJ%\cms"
  call npm run build
  popd
) else (
  echo   1/2  szerkeszto mar fel van epitve
)

:launch
echo   2/2  szerkeszto inditasa
start "Zoldkocsi CMS" /min cmd /c "cd /d %PROJ%\cms && npm run start"

echo.
echo        varakozas...
set /a TRIES=0
:wait
ping -n 3 127.0.0.1 >nul 2>&1
set "CODE="
for /f %%c in ('curl -s -o nul -w "%%{http_code}" --max-time 3 http://localhost:3001/admin 2^>nul') do set "CODE=%%c"
if "!CODE!"=="200" goto ready
if "!CODE!"=="307" goto ready
set /a TRIES+=1
if !TRIES! lss 25 goto wait

rem Nem jott fel rendesen. A leggyakoribb ok egy elromlott build - ez akkor
rem fordul elo, ha ugyanabban a mappaban futott fejlesztoi szerver is.
rem Egyszer ujraepitjuk, es ujraprobaljuk.
if defined REBUILT goto giveup
echo.
echo        nem valaszolt rendesen ^(kod: !CODE!^) - ujraepites
for /f "tokens=5" %%p in ('netstat -ano ^| findstr ":3001" ^| findstr "LISTENING"') do taskkill /F /PID %%p >nul 2>&1
rmdir /s /q "%PROJ%\cms\.next" 2>nul
pushd "%PROJ%\cms"
call npm run build
popd
set "REBUILT=1"
goto launch

:giveup
echo.
echo   [HIBA] A szerkeszto ujraepites utan sem valaszolt ^(kod: !CODE!^).
echo          Nezd meg a "Zoldkocsi CMS" ablakot a talcan, ott lesz a hiba.
echo.
pause
exit /b 1

:ready
echo        kesz.
start "" http://localhost:3001/admin
ping -n 3 127.0.0.1 >nul 2>&1
exit /b 0
