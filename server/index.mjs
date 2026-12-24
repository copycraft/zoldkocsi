/**
 * A Zöldkocsi kiszolgálója.
 *
 * Egyetlen folyamat, két dolgot csinál:
 *
 *   statikus.mjs   — a kész lapot szolgálja ki a dist/ mappából, a `_headers`
 *                    fájlban leírt gyorsítótár-szabályokkal
 *   ertesites.mjs  — fogadja a feliratkozásokat, és időzítve szól, ha új
 *                    cikk jelent meg
 *
 * Miért egy folyamat, és nem kettő? Mert ha az értesítés külön szolgáltatás
 * lenne, saját publikus címet kapna — és akkor a böngésző onnan már MÁS
 * eredetről kérné. Abból CORS lesz, abból pedig az a fajta hiba, ami némán
 * bukik: a feliratkozás nem történik meg, hibaüzenet nélkül. Egy folyamatban
 * ez a kérdés fel sem merül.
 *
 * Függőség nincs: a Node beépített moduljaiból áll.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import * as ertesites from './ertesites.mjs';
import { keszit } from './statikus.mjs';

const GYOKER = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  process.env.DIST_DIR || 'dist',
);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

if (!fs.existsSync(GYOKER)) {
  console.error('[szerver] nincs meg a ' + GYOKER + ' — előbb fut a build (npm run build)');
  process.exit(1);
}

const statikus = keszit(GYOKER);

const szerver = http.createServer(async (kero, valasz) => {
  try {
    // Az értesítés a maga néhány útvonalát elkapja; minden más a lap.
    if (await ertesites.kezel(kero, valasz)) return;
    await statikus.kezel(kero, valasz);
  } catch (hiba) {
    console.error('[szerver] ' + (hiba?.stack ?? hiba));
    if (!valasz.headersSent) {
      valasz.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    }
    valasz.end('Hiba történt.');
  }
});

szerver.listen(PORT, HOST, () => {
  console.log('[szerver] ' + GYOKER);
  console.log('[szerver] figyel: http://' + HOST + ':' + PORT);
  console.log('[szerver] ' + statikus.szabalyokSzama + ' fejlécszabály a _headers fájlból');
  ertesites.inditIdozito();
});

// A konténer leállításakor ne szakadjanak félbe a futó kérések.
for (const jel of ['SIGTERM', 'SIGINT']) {
  process.on(jel, () => szerver.close(() => process.exit(0)));
}
