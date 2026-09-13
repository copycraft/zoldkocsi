@echo off
rem ---------------------------------------------------------------------------
rem  Elinditja a szerkesztoseget a sajat gepen, es megnyitja a bongeszoben.
rem  Ekezet nelkul irva: a parancssor alapertelmezett kodlapja osszetorne oket.
rem ---------------------------------------------------------------------------
title Zoldkocsi - inditas
setlocal enabledelayedexpansion
set "PROJ=C:\Users\vasta\Documents\PROJECTS\zoldkocsi"
set "REBUILT="

echo.
echo   ZOLDKOCSI - inditas
echo.

docker version >nul 2>&1
if errorlevel 1 (
  echo   [HIBA] A Docker Desktop nem fut.
  echo          Inditsd el, varj amig kesz, majd probald ujra.
  echo.
  pause
  exit /b 1
)

echo   1/3  adatbazis
docker start zoldkocsi-postgres >nul 2>&1
if errorlevel 1 (
  echo        elso inditas, letrehozom a konteneret...
  docker run -d --name zoldkocsi-postgres -e POSTGRES_USER=zoldkocsi -e POSTGRES_PASSWORD=localdev -e POSTGRES_DB=zoldkocsi -p 127.0.0.1:5433:5432 postgres:17-alpine >nul
  if errorlevel 1 (
    echo   [HIBA] Az adatbazis nem indult el.
    pause
    exit /b 1
  )
)

rem A Postgres par masodpercig meg nem fogad kapcsolatot. Ha a szerkesztot
rem elobb inditanank, nem talalna az adatbazist es 500-at adna.
set /a DBTRY=0
:dbwait
docker exec zoldkocsi-postgres pg_isready -U zoldkocsi -d zoldkocsi >nul 2>&1
if not errorlevel 1 goto dbready
set /a DBTRY+=1
if !DBTRY! geq 20 (
  echo   [HIBA] Az adatbazis nem valaszolt 40 masodperc alatt.
  pause
  exit /b 1
)
ping -n 3 127.0.0.1 >nul 2>&1
goto dbwait
:dbready
echo        kesz

if not exist "%PROJ%\cms\.next" (
  echo   2/3  szerkeszto epitese ^(elso alkalommal par perc^)
  pushd "%PROJ%\cms"
  call npm run build
  popd
) else (
  echo   2/3  szerkeszto mar fel van epitve
)

:launch
echo   3/3  szerkeszto inditasa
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
