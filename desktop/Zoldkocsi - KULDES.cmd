@echo off
rem ---------------------------------------------------------------------------
rem  Kiteszi az oldalt a netre. Harom lepes:
rem    1. az adatbazisbol markdown fajlok lesznek
rem    2. probabol felepul a kesz HTML (ellenorzesnek)
rem    3. a valtozas felkerul a gitre
rem
rem  A Cloudflare Pages koraban a 3. lepes feltoltes volt. A Threedify maskepp
rem  mukodik: a GIT A DEPLOY. Ami a foagra felkerul, azt a szerver egy percen
rem  belul eszreveszi es ujraepiti maganak - innen nem kell semmit feltolteni.
rem
rem  A 2. lepes megis megmaradt, vedokapunak: ha a build itt elszall, ide sem
rem  kerul fel semmi. Egyszer mar kiment egy ures oldal egy osszeomlott build
rem  utan, es a Threedify ugyanolyan engedelmesen kitenne.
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
echo   2/3  probaepites (ellenorzesnek)
if exist "%PROJ%\dist" rmdir /s /q "%PROJ%\dist"
call npm run build
if errorlevel 1 goto fail

rem VEDOKAPU. Az npm nem mindig ad hibakodot, ha az astro build osszeomlik.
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
echo   3/3  feltoltes a gitre
git add -A
git diff --cached --quiet && (echo        nincs valtozas - nincs mit publikalni & goto kesz)
git commit -q -m "tartalom"
if errorlevel 1 goto fail
git push -q origin main
if errorlevel 1 goto gitfail

:kesz
echo.
echo   ============================================
echo     KESZ.  A szerver egy percen belul frissit.
echo   ============================================
echo.
echo   A haladas itt latszik:
echo       http://192.168.2.10:8000/resources
echo.
pause
exit /b 0

:gitfail
echo.
echo   ============================================
echo     HIBA - a feltoltes nem tortent meg.
echo   ============================================
echo.
echo   A git nem tudott felpusholni. Leggyakoribb okok:
echo     - nincs halozat, vagy a GitHub nem elerheto
echo     - a bejelentkezes lejart ^(futtasd: git push^ es add meg ujra^)
echo     - valaki mas is modositotta kozben a foagot ^(git pull^)
echo.
pause
exit /b 1

:fail
echo.
echo   ============================================
echo     HIBA - a feltoltes nem tortent meg.
echo   ============================================
echo.
echo   A fenti uzenet mondja meg, mi akadt el.
echo.
pause
exit /b 1
