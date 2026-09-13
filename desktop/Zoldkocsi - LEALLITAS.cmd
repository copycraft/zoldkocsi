@echo off
rem ---------------------------------------------------------------------------
rem  Leallitja a szerkesztoseget. Az oldal a neten ettol nem all le:
rem  azt a Cloudflare szolgalja ki, ehhez a gephez semmi koze.
rem ---------------------------------------------------------------------------
title Zoldkocsi - leallitas

echo.
echo   ZOLDKOCSI - leallitas
echo.

echo   1/2  szerkeszto
rem A 3001-es porton figyelo folyamat PID-je a netstat 5. oszlopa.
set "FOUND="
for /f "tokens=5" %%p in ('netstat -ano ^| findstr ":3001" ^| findstr "LISTENING"') do (
  taskkill /F /PID %%p >nul 2>&1
  set "FOUND=1"
)
if defined FOUND (echo        leallitva) else (echo        nem futott)

echo   2/2  adatbazis
docker stop zoldkocsi-postgres >nul 2>&1
if errorlevel 1 (echo        nem futott) else (echo        leallitva)

echo.
echo   Kesz. A zoldkocsi.pages.dev tovabbra is elerheto.
echo.
ping -n 4 127.0.0.1 >nul 2>&1
exit /b 0
