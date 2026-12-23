/**
 * Értesítés új cikkről.
 *
 * Ez a Cloudflare Worker (push/src/index.ts) átírása. Amit cserélni kellett:
 *
 *   D1            -> node:sqlite (beépített, nincs külső csomag)
 *   Cron Trigger  -> saját időzítő a folyamaton belül
 *   env.*         -> környezeti változók (.env.example)
 *
 * Ami NEM változott: a VAPID-aláírás és a jelzés küldése. Az a rész a
 * WebCrypto API-ra épül, ami a Node-ban ugyanúgy megvan — és pont az a rész,
 * amit a legkockázatosabb lenne újraírni: hibás aláírásra a push-szolgáltatók
 * némán 401-et adnak, és az értesítés egyszerűen nem érkezik meg.
 *
 * Ugyanabban a folyamatban fut, mint a lap kiszolgálása. Ezért nincs CORS:
 * a böngésző ugyanarról a címről kéri, ahonnan a cikket is olvassa.
 */
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const FORRAS = process.env.FORRAS ?? process.env.SITE_URL ?? 'https://zoldkocsi.hu';
const VAPID_PUBLIC = process.env.VAPID_PUBLIC ?? '';
const VAPID_PRIVATE_JWK = process.env.VAPID_PRIVATE_JWK ?? '';
const VAPID_SUBJECT = process.env.VAPID_SUBJECT ?? 'mailto:info@zoldkocsi.hu';

/**
 * Az adatbázis helye.
 *
 * A konténer fájlrendszere minden újratelepítéskor elvész, a feliratkozásoknak
 * viszont túl kell élniük. Ezért kell hozzá tartós tároló (Persistent Storage)
 * a Threedify-ban, alapértelmezés szerint /data alá csatolva.
 */
const ADAT_MAPPA = process.env.ADAT_MAPPA ?? '/data';
const ELLENORZES_PERC = Number(process.env.ELLENORZES_PERC) || 10;

/* ------------------------------------------------------------ adatbázis */

fs.mkdirSync(ADAT_MAPPA, { recursive: true });
const db = new DatabaseSync(path.join(ADAT_MAPPA, 'ertesites.sqlite'));

db.exec(`
  CREATE TABLE IF NOT EXISTS feliratkozok (
    endpoint   TEXT PRIMARY KEY,
    p256dh     TEXT NOT NULL,
    auth       TEXT NOT NULL,
    letrehozva TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS allapot (
    kulcs TEXT PRIMARY KEY,
    ertek TEXT NOT NULL
  );
`);

const allapotOlvas = (kulcs) =>
  db.prepare('SELECT ertek FROM allapot WHERE kulcs = ?').get(kulcs)?.ertek ?? null;

const allapotIr = (kulcs, ertek) =>
  db
    .prepare(
      'INSERT INTO allapot (kulcs, ertek) VALUES (?, ?) ' +
        'ON CONFLICT(kulcs) DO UPDATE SET ertek = excluded.ertek',
    )
    .run(kulcs, ertek);

/* ---------------------------------------------------------------- VAPID */

const b64u = (adat) => Buffer.from(adat).toString('base64url');
const b64uSzoveg = (s) => Buffer.from(s, 'utf8').toString('base64url');

/**
 * A push-szolgáltató felé szóló azonosító jegy.
 *
 * Minden szolgáltatóhoz (Google, Mozilla, Apple) külön kell, mert a jegyben
 * benne van a címzett: ezért nem lehet egyszer legyártani és eltenni.
 */
async function vapidJegy(cel) {
  const jwk = JSON.parse(VAPID_PRIVATE_JWK);

  const kulcs = await crypto.subtle.importKey(
    'jwk',
    { kty: jwk.kty, crv: jwk.crv, x: jwk.x, y: jwk.y, d: jwk.d },
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign'],
  );

  const fej = b64uSzoveg(JSON.stringify({ typ: 'JWT', alg: 'ES256' }));
  const test = b64uSzoveg(
    JSON.stringify({
      aud: cel,
      exp: Math.floor(Date.now() / 1000) + 12 * 3600,
      sub: VAPID_SUBJECT,
    }),
  );

  const alairas = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    kulcs,
    Buffer.from(fej + '.' + test, 'utf8'),
  );

  return fej + '.' + test + '.' + b64u(new Uint8Array(alairas));
}

/* --------------------------------------------------------------- küldés */

/** Egy jelzés elküldése. A válasz státusza dönti el, megmarad-e a feliratkozás. */
async function jelzes(fel) {
  const cel = new URL(fel.endpoint).origin;
  const jegy = await vapidJegy(cel);

  const v = await fetch(fel.endpoint, {
    method: 'POST',
    headers: {
      TTL: '86400',
      Urgency: 'normal',
      Authorization: 'vapid t=' + jegy + ', k=' + VAPID_PUBLIC,
      'Content-Length': '0',
    },
  });

  return v.status;
}

async function kuldMindenkinek() {
  const lista = db.prepare('SELECT endpoint, p256dh, auth FROM feliratkozok').all();

  let kuldve = 0;
  const halottak = [];

  for (const fel of lista) {
    let statusz = 0;
    try {
      statusz = await jelzes(fel);
    } catch {
      continue; // átmeneti hiba: maradjon meg, a következő cikknél újra próbáljuk
    }

    if (statusz === 404 || statusz === 410) {
      // A böngésző törölte a feliratkozást (app eltávolítva, engedély megvonva).
      halottak.push(fel.endpoint);
    } else if (statusz >= 200 && statusz < 300) {
      kuldve++;
    }
  }

  const torol = db.prepare('DELETE FROM feliratkozok WHERE endpoint = ?');
  for (const e of halottak) torol.run(e);

  return { kuldve, torolve: halottak.length };
}

/* ------------------------------------------------------------- új cikk? */

/**
 * Megnézi, jelent-e meg új cikk, és ha igen, szól.
 *
 * Az ELSŐ futásnál nem küld semmit, csak megjegyzi, mi a legfrissebb — különben
 * a bekapcsolás pillanatában mindenki kapna egy értesítést egy régi cikkről.
 */
async function ellenoriz() {
  let adat;
  try {
    const v = await fetch(FORRAS + '/notifications.json?t=' + Date.now(), {
      headers: { 'Cache-Control': 'no-cache' },
    });
    if (!v.ok) return 'a forrás ' + v.status + ' hibát adott';
    adat = await v.json();
  } catch (hiba) {
    return 'a forrás nem érhető el: ' + hiba.message;
  }

  if (adat.ures || !adat.url) return 'nincs megjelent cikk';

  const utolso = allapotOlvas('utolso_url');
  if (utolso === adat.url) return 'nincs új cikk';

  allapotIr('utolso_url', adat.url);
  if (utolso === null) return 'első futás, csak megjegyeztem: ' + adat.url;

  const { kuldve, torolve } = await kuldMindenkinek();
  return 'új cikk, ' + kuldve + ' értesítés ment ki, ' + torolve + ' halott feliratkozás törölve';
}

/* ------------------------------------------------------------- útvonalak */

const valaszol = (valasz, test, statusz = 200) =>
  valasz
    .writeHead(statusz, { 'Content-Type': 'application/json; charset=utf-8' })
    .end(JSON.stringify(test));

const testOlvas = (kero) =>
  new Promise((resolve) => {
    let s = '';
    kero.on('data', (c) => {
      s += c;
      if (s.length > 10_000) kero.destroy(); // egy feliratkozás ennél sosem nagyobb
    });
    kero.on('end', () => {
      try {
        resolve(JSON.parse(s));
      } catch {
        resolve(null);
      }
    });
  });

/**
 * Elkapja a sajátjait, és igazat ad vissza, ha ő válaszolt.
 *
 * Minden más kérés a statikus kiszolgálóra megy tovább.
 */
export async function kezel(kero, valasz) {
  const utvonal = new URL(kero.url, 'http://x').pathname;

  if (utvonal === '/feliratkozas' && kero.method === 'POST') {
    const adat = await testOlvas(kero);
    if (!adat?.endpoint || !adat.keys?.p256dh || !adat.keys?.auth) {
      valaszol(valasz, { hiba: 'hiányos feliratkozás' }, 400);
      return true;
    }

    db.prepare(
      'INSERT INTO feliratkozok (endpoint, p256dh, auth) VALUES (?, ?, ?) ' +
        'ON CONFLICT(endpoint) DO UPDATE SET p256dh = excluded.p256dh, auth = excluded.auth',
    ).run(adat.endpoint, adat.keys.p256dh, adat.keys.auth);

    valaszol(valasz, { rendben: true });
    return true;
  }

  if (utvonal === '/leiratkozas' && kero.method === 'POST') {
    const adat = await testOlvas(kero);
    if (!adat?.endpoint) {
      valaszol(valasz, { hiba: 'hiányzó endpoint' }, 400);
      return true;
    }

    db.prepare('DELETE FROM feliratkozok WHERE endpoint = ?').run(adat.endpoint);
    valaszol(valasz, { rendben: true });
    return true;
  }

  if (utvonal === '/ertesites/allapot') {
    const n = db.prepare('SELECT COUNT(*) AS n FROM feliratkozok').get().n;
    valaszol(valasz, { feliratkozok: n, utolso: allapotOlvas('utolso_url') });
    return true;
  }

  return false;
}

/**
 * A Cron Trigger helyett saját időzítő.
 *
 * A Threedify tudna ütemezett feladatot futtatni, de az külön beállítást
 * igényelne a felületen. Ez így magától működik, amint a konténer elindul —
 * eggyel kevesebb dolog, amit el lehet felejteni.
 */
export function inditIdozito() {
  if (!VAPID_PRIVATE_JWK || !VAPID_PUBLIC) {
    console.warn('[ertesites] nincs VAPID kulcs — az értesítés ki van kapcsolva');
    console.warn('[ertesites] lásd .env.example; a lap enélkül is teljesen működik');
    return;
  }

  const kor = async () => {
    try {
      console.log('[ertesites] ' + (await ellenoriz()));
    } catch (hiba) {
      console.error('[ertesites] hiba az ellenőrzésnél: ' + hiba.message);
    }
  };

  setTimeout(kor, 10_000); // az induláskor egyszer, miután a hálózat felállt
  setInterval(kor, ELLENORZES_PERC * 60_000);

  console.log(
    '[ertesites] forrás: ' + FORRAS + ', ellenőrzés ' + ELLENORZES_PERC + ' percenként',
  );
  console.log('[ertesites] adatbázis: ' + path.join(ADAT_MAPPA, 'ertesites.sqlite'));
}
