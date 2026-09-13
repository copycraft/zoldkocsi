@echo off
rem ---------------------------------------------------------------------------
rem  Kiteszi az oldalt a netre. Harom lepes:
rem    1. az adatbazisbol markdown fajlok lesznek
rem    2. azokbol felepul a kesz HTML
rem    3. a HTML felmegy a Cloudflare-re
rem
rem  A kanonikus linkek, a sitemap es a JSON-LD az astro.config.mjs-ben beallitott
rem  cimbol keszulnek: https://zoldkocsi.hu. Itt NEM irjuk felul, mert akkor a
rem  sajat domainen is a pages.dev-re mutatnanak a linkek, es a Google azt
rem  tekintene az igazi valtozatnak.
rem ---------------------------------------------------------------------------
title Zoldkocsi - kuldes
set "PROJ=C:\Users\vasta\Documents\PROJECTS\zoldkocsi"

cd /d "%PROJ%"

echo.
echo   ZOLDKOCSI - kuldes a netre
echo.

rem Az exporthoz kell az adatbazis; ha nem fut, elinditjuk.
docker start zoldkocsi-postgres >nul 2>&1

echo   1/3  tartalom kiirasa az adatbazisbol
pushd "%PROJ%\cms"
call npm run export
if errorlevel 1 (popd & goto fail)
popd

echo.
echo   2/3  oldal epitese
rem A regi dist takaritasa: kulonben egy felbeszakadt build utan a korabbi
rem fajlok bennmaradnanak, es ugy tunne, mintha sikerult volna.
if exist "%PROJ%\dist" rmdir /s /q "%PROJ%\dist"
call npm run build
if errorlevel 1 goto fail

rem VEDOKAPU. Az npm nem mindig ad hibakodot, ha az astro build osszeomlik
rem (volt ra pelda: a build elszallt, megis 0-val tert vissza, es egy ures
rem oldal ment ki elesbe). Ezert a kimenetet magat ellenorizzuk.
if not exist "%PROJ%\dist\index.html" (
  echo.
  echo   [HIBA] A build nem keszult el: nincs dist\index.html.
  echo          NEM toltok fel semmit - az eles oldal erintetlen marad.
  goto fail
)
set "SIZE=0"
for %%A in ("%PROJ%\dist\index.html") do set "SIZE=%%~zA"
if %SIZE% lss 1000 (
  echo.
  echo   [HIBA] A fooldal gyanusan kicsi ^(%SIZE% bajt^) - valoszinuleg csonka.
  echo          NEM toltok fel semmit - az eles oldal erintetlen marad.
  goto fail
)
echo        rendben ^(fooldal: %SIZE% bajt^)

echo.
echo   3/3  feltoltes a Cloudflare-re
call npx wrangler pages deploy dist --project-name=zoldkocsi --branch=main --commit-dirty=true
if errorlevel 1 goto fail

echo.
echo   ============================================
echo     KESZ.  https://zoldkocsi.hu
echo   ============================================
echo.
pause
exit /b 0

:fail
echo.
echo   ============================================
echo     HIBA - a feltoltes nem tortent meg.
echo   ============================================
echo.
echo   A fenti uzenet mondja meg, mi akadt el.
echo   Ha "not authenticated" all benne, futtasd egyszer:
echo       npx wrangler login
echo.
pause
exit /b 1
