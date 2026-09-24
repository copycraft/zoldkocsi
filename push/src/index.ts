/**
 * Értesítésküldő a Zöldkocsihoz.
 *
 * Miért külön szolgáltatás? Mert az értesítés akkor is kell, ha a szegedi gép
 * alszik. A lap statikus fájlokból áll, azok mögött nincs futó szerver — ez a
 * Worker az egyetlen mindig elérhető pont.
 *
 * Mit csinál:
 *   - feliratkozásokat tárol (D1),
 *   - tízpercenként megnézi a lap notifications.json fájlját,
 *   - ha új cikk jelent meg, jelzést küld minden feliratkozónak.
 *
 * A küldött üzenet ÜRES. A böngésző service workere kéri le a szöveget a
 * lapról. Így nem kell itt kézzel implementálni a tartalom titkosítását
 * (ECDH + HKDF + AES-GCM), aminek minden hibája néma lenne: az értesítés
 * egyszerűen nem érkezne meg, hibaüzenet nélkül.
 */

export interface Env {
  DB: D1Database;
  /** A VAPID titkos kulcs JWK-ként. Secret, nem a kódban. */
  VAPID_PRIVATE_JWK: string;
  /** A hozzá tartozó nyilvános kulcs, nyers pont base64url-ben. */
  VAPID_PUBLIC: string;
  /** Kapcsolat a push-szolgáltatók felé, ha gond van. */
  VAPID_SUBJECT: string;
  /** A lap címe, ahonnan a notifications.json jön. */
  FORRAS: string;
}

type Feliratkozo = { endpoint: string; p256dh: string; auth: string };

/* ---------------------------------------------------------------- segédek */

const b64u = (adat: ArrayBuffer | Uint8Array): string => {
  const bajtok = adat instanceof Uint8Array ? adat : new Uint8Array(adat);
  let s = '';
  for (const b of bajtok) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

const b64uSzoveg = (s: string) => b64u(new TextEncoder().encode(s));

/** Csak a saját lapunk hívhatja; máshonnan ne lehessen feliratkozásokat írni. */
function korsFejlecek(env: Env, kero: Request): HeadersInit {
  const eredet = kero.headers.get('Origin') ?? '';
  const engedett = [env.FORRAS, 'http://localhost:4173', 'http://localhost:4321'];
  return {
    'Access-Control-Allow-Origin': engedett.includes(eredet) ? eredet : env.FORRAS,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
  };
}

const valasz = (env: Env, kero: Request, test: unknown, statusz = 200) =>
  new Response(JSON.stringify(test), {
    status: statusz,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...korsFejlecek(env, kero) },
  });

/* ------------------------------------------------------------------ VAPID */

/**
 * A push-szolgáltató felé szóló azonosító jegy.
 *
 * Minden szolgáltatóhoz (Google, Mozilla, Apple) külön kell, mert a jegyben
 * benne van a címzett: ezért nem lehet egyszer legyártani és eltenni.
 */
async function vapidJegy(env: Env, cel: string): Promise<string> {
  const jwk = JSON.parse(env.VAPID_PRIVATE_JWK) as JsonWebKey;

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
      sub: env.VAPID_SUBJECT,
    }),
  );

  const alairas = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    kulcs,
    new TextEncoder().encode(fej + '.' + test),
  );

  return fej + '.' + test + '.' + b64u(alairas);
}

/* ------------------------------------------------------------------ küldés */

/** Egy jelzés elküldése. A válasz státusza dönti el, megmarad-e a feliratkozás. */
async function jelzes(env: Env, fel: Feliratkozo): Promise<number> {
  const cel = new URL(fel.endpoint).origin;
  const jegy = await vapidJegy(env, cel);

  const v = await fetch(fel.endpoint, {
    method: 'POST',
    headers: {
      TTL: '86400',
      Urgency: 'normal',
      Authorization: 'vapid t=' + jegy + ', k=' + env.VAPID_PUBLIC,
      'Content-Length': '0',
    },
  });

  return v.status;
}

/** Mindenkinek kiküldi a jelzést, és kitakarítja a megszűnt feliratkozásokat. */
async function kuldMindenkinek(env: Env): Promise<{ kuldve: number; torolve: number }> {
  const { results } = await env.DB.prepare(
    'SELECT endpoint, p256dh, auth FROM feliratkozok',
  ).all<Feliratkozo>();

  let kuldve = 0;
  const halottak: string[] = [];

  for (const fel of results ?? []) {
    let statusz = 0;
    try {
      statusz = await jelzes(env, fel);
    } catch {
      continue; // átmeneti hiba: maradjon meg, a következő cikknél újra próbáljuk
    }

    if (statusz === 404 || statusz === 410) {
      // A böngésző törölte a feliratkozást (app eltávolítva, engedély megvonva).
      // Ezeket ki kell venni, különben örökre itt maradnának.
      halottak.push(fel.endpoint);
    } else if (statusz >= 200 && statusz < 300) {
      kuldve++;
    }
  }

  for (const e of halottak) {
    await env.DB.prepare('DELETE FROM feliratkozok WHERE endpoint = ?').bind(e).run();
  }

  return { kuldve, torolve: halottak.length };
}

/* ------------------------------------------------------------ új cikk-e */

async function allapot(env: Env, kulcs: string): Promise<string | null> {
  const sor = await env.DB.prepare('SELECT ertek FROM allapot WHERE kulcs = ?')
    .bind(kulcs)
    .first<{ ertek: string }>();
  return sor?.ertek ?? null;
}

async function allapotIr(env: Env, kulcs: string, ertek: string): Promise<void> {
  await env.DB.prepare(
    'INSERT INTO allapot (kulcs, ertek) VALUES (?, ?) ON CONFLICT(kulcs) DO UPDATE SET ertek = excluded.ertek',
  )
    .bind(kulcs, ertek)
    .run();
}

/**
 * Megnézi, jelent-e meg új cikk, és ha igen, szól.
 *
 * Az ELSŐ futásnál nem küld semmit, csak megjegyzi, mi a legfrissebb — különben
 * a bekapcsolás pillanatában mindenki kapna egy értesítést egy régi cikkről.
 */
async function ellenoriz(env: Env): Promise<string> {
  const v = await fetch(env.FORRAS + '/notifications.json?t=' + Date.now(), {
    cf: { cacheTtl: 0, cacheEverything: false },
  });
  if (!v.ok) return 'a forrás ' + v.status + ' hibát adott';

  const adat = (await v.json()) as { url?: string; ures?: boolean };
  if (adat.ures || !adat.url) return 'nincs megjelent cikk';

  const utolso = await allapot(env, 'utolso_url');
  if (utolso === adat.url) return 'nincs új cikk';

  await allapotIr(env, 'utolso_url', adat.url);

  if (utolso === null) return 'első futás, csak megjegyeztem: ' + adat.url;

  const { kuldve, torolve } = await kuldMindenkinek(env);
  return 'új cikk, ' + kuldve + ' értesítés ment ki, ' + torolve + ' halott feliratkozás törölve';
}

/* ------------------------------------------------------------------ belépő */

export default {
  async fetch(kero: Request, env: Env): Promise<Response> {
    const url = new URL(kero.url);

    if (kero.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: korsFejlecek(env, kero) });
    }

    if (url.pathname === '/feliratkozas' && kero.method === 'POST') {
      let adat: { endpoint?: string; keys?: { p256dh?: string; auth?: string } };
      try {
        adat = await kero.json();
      } catch {
        return valasz(env, kero, { hiba: 'hibás JSON' }, 400);
      }

      if (!adat.endpoint || !adat.keys?.p256dh || !adat.keys?.auth) {
        return valasz(env, kero, { hiba: 'hiányos feliratkozás' }, 400);
      }

      await env.DB.prepare(
        'INSERT INTO feliratkozok (endpoint, p256dh, auth) VALUES (?, ?, ?) ' +
          'ON CONFLICT(endpoint) DO UPDATE SET p256dh = excluded.p256dh, auth = excluded.auth',
      )
        .bind(adat.endpoint, adat.keys.p256dh, adat.keys.auth)
        .run();

      return valasz(env, kero, { rendben: true });
    }

    if (url.pathname === '/leiratkozas' && kero.method === 'POST') {
      let adat: { endpoint?: string };
      try {
        adat = await kero.json();
      } catch {
        return valasz(env, kero, { hiba: 'hibás JSON' }, 400);
      }
      if (!adat.endpoint) return valasz(env, kero, { hiba: 'hiányzó endpoint' }, 400);

      await env.DB.prepare('DELETE FROM feliratkozok WHERE endpoint = ?').bind(adat.endpoint).run();
      return valasz(env, kero, { rendben: true });
    }

    if (url.pathname === '/allapot') {
      const db = await env.DB.prepare('SELECT COUNT(*) AS n FROM feliratkozok').first<{ n: number }>();
      return valasz(env, kero, {
        feliratkozok: db?.n ?? 0,
        utolso: await allapot(env, 'utolso_url'),
      });
    }

    return valasz(env, kero, { hiba: 'ismeretlen útvonal' }, 404);
  },

  async scheduled(_esemeny: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
    ctx.waitUntil(
      ellenoriz(env).then((eredmeny) => {
        console.log('[ertesites] ' + eredmeny);
      }),
    );
  },
};
