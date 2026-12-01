#!/usr/bin/env bash
# Publikálás Threedify-ra.
#
#   ./scripts/deploy.sh
#
# A Cloudflare Pages korában ez a szkript FELTÖLTÖTTE a kész HTML-t. A
# Threedify másképp működik: a git a deploy. Ami a főágra felkerül, azt a
# szerver egy percen belül észreveszi és újraépíti magának.
#
# Akkor minek épít ez a szkript is?
#
# Védőkapunak. Egyszer már kiment egy összeomlott build után egy üres oldal
# (az npm nem mindig ad hibakódot, ha az astro elszáll). Itt derüljön ki, a
# saját gépen, ne a szerveren — mert ha a hibás állapot egyszer felkerül a
# gitre, a Threedify engedelmesen ki is teszi.
set -euo pipefail

cd "$(dirname "$0")/.."

AG=$(git rev-parse --abbrev-ref HEAD)

echo "▸ próbaépítés (ellenőrzésnek; a szerver újra fogja építeni)"
# A régi dist takarítása: különben egy félbeszakadt build után a korábbi
# fájlok bennmaradnának, és úgy tűnne, mintha sikerült volna.
rm -rf dist
npm run build

if [ ! -f dist/index.html ]; then
  echo "✗ A build nem készült el: nincs dist/index.html."
  echo "  NEM töltök fel semmit — az éles oldal érintetlen marad."
  exit 1
fi

MERET=$(wc -c < dist/index.html)
if [ "$MERET" -lt 1000 ]; then
  echo "✗ A főoldal gyanúsan kicsi ($MERET bájt) — valószínűleg csonka."
  echo "  NEM töltök fel semmit — az éles oldal érintetlen marad."
  exit 1
fi
echo "  rendben (főoldal: $MERET bájt)"

if [ -z "$(git status --porcelain)" ]; then
  echo "▸ nincs változás — nincs mit publikálni"
  exit 0
fi

echo "▸ ami felkerül:"
git status --porcelain | sed 's/^/    /'

git add -A
git commit -q -m "tartalom: $(date '+%Y-%m-%d %H:%M')"
git push -q origin "$AG"

echo
echo "✓ feltöltve a(z) $AG ágra."
echo "  A Threedify egy percen belül újraépíti. A haladás itt látszik:"
echo "  http://192.168.2.10:8000/resources"
