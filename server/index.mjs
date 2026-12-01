/**
 * A statikus lap kiszolgálója.
 *
 * A Cloudflare Pages helyett ez szolgálja ki a dist/ tartalmát a Threedify
 * konténerében. Nem azért van saját szerver, mert jobb a beépítettnél, hanem
 * mert a `_headers` fájl Pages-specifikus: a Railpack statikus kiszolgálója
 * nem ismeri. Enélkül minden visszatérő olvasó újratöltené a betűtípust, a
 * CSS-t és a képeket — pont azt veszítenénk el, amiért az egész lap készült.
 *
 * Ezért ez a szerver UGYANAZT a `_headers` fájlt olvassa, ami eddig is a
 * szabályokat adta. Egy forrás marad, nem kettő, ami előbb-utóbb elcsúszna.
 *
 * Függőség nincs: a Node beépített moduljaiból áll.
 */
import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const GYOKER = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  process.env.DIST_DIR ?? 'dist',
);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

/* ------------------------------------------------------------------ MIME */

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.mp4': 'video/mp4',
  '.m4v': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.wasm': 'application/wasm',
  '.map': 'application/json; charset=utf-8',
};

/* --------------------------------------------------------------- _headers */

/**
 * A Cloudflare `_headers` formátumának értelmezése.
 *
 *   /utvonal/*
 *     Fejlec-Nev: ertek
 *
 * A szabályok SORRENDBEN alkalmazódnak, a későbbi felülírja a korábbit —
 * ezért áll a fájl elején a mindenre vonatkozó `/*`, és utána a pontosabbak.
 */
function szabalyokBeolvas(fajl) {
  let szoveg;
  try {
    szoveg = fs.readFileSync(fajl, 'utf8');
  } catch {
    console.warn('[szerver] nincs _headers — fejlécek nélkül szolgálok ki');
    return [];
  }

  const szabalyok = [];
  let aktualis = null;

  for (const sor of szoveg.split(/\r?\n/)) {
    if (!sor.trim() || sor.trim().startsWith('#')) continue;

    if (!/^\s/.test(sor)) {
      aktualis = { minta: mintaRegexbe(sor.trim()), fejlecek: [] };
      szabalyok.push(aktualis);
      continue;
    }

    if (!aktualis) continue;
    const ketto = sor.indexOf(':');
    if (ketto < 0) continue;
    aktualis.fejlecek.push([sor.slice(0, ketto).trim(), sor.slice(ketto + 1).trim()]);
  }

  return szabalyok;
}

/** A `*` tetszőleges karaktersort jelent; minden más önmagát. */
function mintaRegexbe(minta) {
  const vedett = minta.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
  return new RegExp('^' + vedett + '$');
}

const SZABALYOK = szabalyokBeolvas(path.join(GYOKER, '_headers'));

function fejlecekhez(utvonal) {
  const ki = {};
  for (const sz of SZABALYOK) {
    if (!sz.minta.test(utvonal)) continue;
    for (const [nev, ertek] of sz.fejlecek) ki[nev] = ertek;
  }
  return ki;
}

/* ----------------------------------------------------------------- fájlok */

async function allapot(fajl) {
  try {
    const st = await fsp.stat(fajl);
    return st.isFile() ? st : null;
  } catch {
    return null;
  }
}

/** Gyenge ETag a méretből és a módosítás idejéből — tartalom beolvasása nélkül. */
const etag = (st) =>
  '"' +
  crypto
    .createHash('sha1')
    .update(st.size + '-' + st.mtimeMs)
    .digest('base64')
    .slice(0, 20) +
  '"';

/**
 * A kért útvonalból fájl.
 *
 * Végigjárja, amit a Pages is: pontos találat, könyvtárindex, és a
 * kiterjesztés nélküli címek átirányítása a perjeles alakra (a sitemap és a
 * kanonikus linkek is úgy hivatkoznak).
 */
async function feloldas(utvonal) {
  if (utvonal.endsWith('/')) {
    const index = path.join(GYOKER, utvonal, 'index.html');
    const st = await allapot(index);
    return st ? { fajl: index, st, utvonal: utvonal + 'index.html' } : null;
  }

  const pontos = path.join(GYOKER, utvonal);
  const st = await allapot(pontos);
  if (st) return { fajl: pontos, st, utvonal };

  // /hirek -> /hirek/  (csak ha tényleg van ott könyvtár)
  if (!path.extname(utvonal)) {
    const index = path.join(GYOKER, utvonal, 'index.html');
    if (await allapot(index)) return { atiranyitas: utvonal + '/' };
  }

  return null;
}

/* ---------------------------------------------------------------- kérések */

const szerver = http.createServer(async (kero, valasz) => {
  // A HEAD ugyanazt kapja, mint a GET, csak test nélkül — a Node ezt magától
  // megoldja, ha nem írunk testet. Minden mást visszautasítunk.
  if (kero.method !== 'GET' && kero.method !== 'HEAD') {
    valasz.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  let utvonal;
  try {
    utvonal = decodeURIComponent(new URL(kero.url, 'http://x').pathname);
  } catch {
    valasz.writeHead(400).end();
    return;
  }

  // Kilépés a gyökérből: a normalizálás után is a dist/ alatt kell maradni.
  const normalt = path.posix.normalize(utvonal);
  if (normalt.includes('..') || normalt.includes('\0')) {
    valasz.writeHead(400).end();
    return;
  }

  // A _headers a Pages beállításfájlja, nem olvasmány. A Pages sem adja ki.
  if (normalt === '/_headers') {
    await hibat(valasz, 404, kero);
    return;
  }

  const talalat = await feloldas(normalt);

  if (talalat?.atiranyitas) {
    valasz.writeHead(301, { Location: talalat.atiranyitas }).end();
    return;
  }

  if (!talalat) {
    await hibat(valasz, 404, kero);
    return;
  }

  await kikuld(kero, valasz, talalat.fajl, talalat.st, talalat.utvonal);
});

/** A 404-oldalt a build gyártja; ha mégsem lenne, marad a csupasz szöveg. */
async function hibat(valasz, kod, kero) {
  const fajl = path.join(GYOKER, '404.html');
  const st = await allapot(fajl);

  if (!st) {
    valasz.writeHead(kod, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Nincs ilyen oldal.');
    return;
  }

  valasz.writeHead(kod, {
    'Content-Type': MIME['.html'],
    'Content-Length': st.size,
    ...fejlecekhez('/404.html'),
  });
  if (kero.method === 'HEAD') return valasz.end();
  fs.createReadStream(fajl).pipe(valasz);
}

async function kikuld(kero, valasz, fajl, st, utvonal) {
  const kiterjesztes = path.extname(fajl).toLowerCase();
  const szabaly = fejlecekhez(utvonal);

  const fejlecek = {
    'Content-Type': MIME[kiterjesztes] ?? 'application/octet-stream',
    'Last-Modified': st.mtime.toUTCString(),
    ETag: etag(st),
    // A videó tekeréséhez a böngészőnek tudnia kell, hogy kérhet darabokat.
    'Accept-Ranges': 'bytes',
    ...szabaly,
  };

  // Változatlan? Akkor ne küldjük el újra.
  if (kero.headers['if-none-match'] === fejlecek.ETag) {
    valasz.writeHead(304, { ETag: fejlecek.ETag, 'Cache-Control': fejlecek['Cache-Control'] ?? '' });
    valasz.end();
    return;
  }

  // Részleges kérés: ettől lehet a videóban előre-hátra ugrani. Enélkül a
  // lejátszó az egész fájlt letölti, mielőtt bármit mutatna.
  const range = kero.headers['range'];
  const m = range && /^bytes=(\d*)-(\d*)$/.exec(range.trim());

  if (m) {
    let tol = m[1] === '' ? null : Number(m[1]);
    let ig = m[2] === '' ? null : Number(m[2]);

    if (tol === null && ig === null) {
      valasz.writeHead(416, { 'Content-Range': 'bytes */' + st.size }).end();
      return;
    }
    if (tol === null) {
      // "bytes=-500" = az utolsó 500 bájt
      tol = Math.max(0, st.size - ig);
      ig = st.size - 1;
    } else if (ig === null || ig >= st.size) {
      ig = st.size - 1;
    }

    if (tol > ig || tol >= st.size) {
      valasz.writeHead(416, { 'Content-Range': 'bytes */' + st.size }).end();
      return;
    }

    valasz.writeHead(206, {
      ...fejlecek,
      'Content-Range': 'bytes ' + tol + '-' + ig + '/' + st.size,
      'Content-Length': ig - tol + 1,
    });
    if (kero.method === 'HEAD') return valasz.end();
    fs.createReadStream(fajl, { start: tol, end: ig }).pipe(valasz);
    return;
  }

  valasz.writeHead(200, { ...fejlecek, 'Content-Length': st.size });
  if (kero.method === 'HEAD') return valasz.end();
  fs.createReadStream(fajl).pipe(valasz);
}

if (!fs.existsSync(GYOKER)) {
  console.error('[szerver] nincs meg a ' + GYOKER + ' — előbb fut a build (npm run build)');
  process.exit(1);
}

szerver.listen(PORT, HOST, () => {
  console.log('[szerver] ' + GYOKER);
  console.log('[szerver] figyel: http://' + HOST + ':' + PORT);
  console.log('[szerver] ' + SZABALYOK.length + ' fejlécszabály a _headers fájlból');
});

// A konténer leállításakor ne szakadjanak félbe a futó kérések.
for (const jel of ['SIGTERM', 'SIGINT']) {
  process.on(jel, () => szerver.close(() => process.exit(0)));
}
