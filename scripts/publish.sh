#!/usr/bin/env bash
# Publikálás a szerkesztőből.
#
# Ez a DEPLOY_COMMAND a konténeren: a szerkesztő ezt indítja el, miután kiírta
# a Markdown-fájlt (tíz másodperc késleltetéssel, hogy több mentés egy
# publikálássá álljon össze).
#
# Nem buildel semmit: a git a deploy. Ami felkerül, azt a Threedify egy percen
# belül észreveszi, és a LAP appját építi újra. A szerkesztő konténere ehhez
# hozzá sem nyúl.
#
# A gépen futtatva a scripts/deploy.sh a használandó: az előbb épít egy
# próbát, mert ott a build hibája is ott derül ki. Itt erre nincs mód — a
# szerkesztő konténerében nincs is Astro.
set -euo pipefail

cd "${ASTRO_ROOT:-$(dirname "$0")/..}"

if [ -z "$(git status --porcelain)" ]; then
  echo "[publish] nincs változás — nincs mit publikálni"
  exit 0
fi

echo "[publish] ami felkerül:"
git status --porcelain | sed 's/^/    /'

git add -A
git commit -q -m "tartalom: $(date '+%Y-%m-%d %H:%M')"

AG=$(git rev-parse --abbrev-ref HEAD)

# A push ütközhet, ha közben a gépről is ment fel valami. Ilyenkor nem
# erőltetjük: inkább ráhúzzuk a frisset, és újrapróbáljuk egyszer. Ennél
# többet nem automatizálunk — a kézi feloldás biztonságosabb.
if ! git push -q origin "$AG" 2>/dev/null; then
  echo "[publish] a push ütközött, ráhúzom a távolit és újrapróbálom"
  git pull --rebase -q origin "$AG"
  git push -q origin "$AG"
fi

echo "[publish] kész — a Threedify egy percen belül újraépíti a lapot"
