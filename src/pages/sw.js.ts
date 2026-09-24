/**
 * A service worker forrasa.
 *
 * Azert vegpont es nem statikus fajl, mert a verziobelyeget a buildeles adja:
 * enelkul kezzel kellene atirni egy szamot minden kiadaskor, es aki elfelejti,
 * az regi oldalt szolgal ki a latogatoknak — csendben, napokig.
 *
 * A service worker a legkonnyebben elronthato resze egy oldalnak: ha egyszer
 * bejegyezte magat, akkor o valaszol MINDEN kerésre, akkor is, ha hibas. Ezert
 * a szabalyok itt szandekosan szigoruak, es inkabb a halozat nyer, mint a
 * gyorsitotar.
 */
import type { APIRoute } from 'astro';

/* A buildeles ideje. Minden kiadas uj HTML-gyorsitotarat kap, a hashelt
   fajlok tara viszont MEGMARAD — azok neveben ott a tartalom lenyomata,
   tehat nem tudnak elavulni, es kar lenne ujraletolteni oket. */
const VERSION = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14);

const sw = /* js */ `
const VERSION = '${VERSION}';
const OLDAL_TAR = 'zk-oldalak-' + VERSION;
const FAJL_TAR = 'zk-fajlok';          // szandekosan nincs benne a verzio
const OFFLINE = '/offline/';

// Mennyi ferjen beluk. A Cache API a beszurasi sorrendet tartja, tehat a
// legregebbi bejegyzes esik ki elsokent.
const OLDAL_MAX = 60;
const FAJL_MAX = 200;

/** Tartalom-hashelt, tehat orokre eltehetok. */
const orokre = (u) => u.pathname.startsWith('/_astro/') || u.pathname.startsWith('/fonts/');

/** Kepek es ikonok: fix nevuek, de ritkan valtoznak. */
const lassanValtozo = (u) =>
  u.pathname.startsWith('/og/') ||
  u.pathname.endsWith('.png') ||
  u.pathname.endsWith('.ico') ||
  u.pathname === '/manifest.webmanifest';

async function nyes(nev, max) {
  const tar = await caches.open(nev);
  const kulcsok = await tar.keys();
  for (let i = 0; i < kulcsok.length - max; i++) await tar.delete(kulcsok[i]);
}

/**
 * Eltesz egy valaszt a tarba.
 *
 * A masolatot AZONNAL keszitjuk el, meg mielott a valasz teste elindulna az
 * oldal fele — egy testet csak egyszer lehet kiolvasni, es ha elkesunk, a
 * masolat mar ures. A tenyleges irast az esemeny waitUntil-je tartja eletben:
 * nelkule a bongeszo leallithatja a workert, mielott az iras befejezodne, es
 * a tar csendben ures marad.
 *
 * (Backtick ebben a szovegben nem szerepelhet: az egesz worker egy
 * sablonliteral belsejeben el, es egy backtick lezarna.)
 */
function eltesz(e, nev, keres, valasz, max) {
  // Csak a sajat, sikeres valaszainkat. A 'basic' kizarja az atlatszatlan
  // (mas eredetu) valaszokat, amikrol nem tudhatjuk, hibasak-e.
  if (!valasz || !valasz.ok || valasz.type !== 'basic') return valasz;

  const masolat = valasz.clone();
  e.waitUntil(
    (async () => {
      const tar = await caches.open(nev);
      await tar.put(keres, masolat);
      await nyes(nev, max);
    })(),
  );
  return valasz;
}

self.addEventListener('install', (e) => {
  // Az offline oldal az egyetlen, amit elore letoltunk: enelkul pont akkor
  // hianyozna, amikor szukseg lenne ra.
  e.waitUntil(
    caches.open(OLDAL_TAR).then((t) => t.add(new Request(OFFLINE, { cache: 'reload' }))),
  );
  // Nincs varakozas: a fajlok tarat nem uritjuk, tehat a mar nyitott oldal
  // alol sem tunik el semmi.
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    (async () => {
      const nevek = await caches.keys();
      await Promise.all(
        nevek
          .filter((n) => n.startsWith('zk-oldalak-') && n !== OLDAL_TAR)
          .map((n) => caches.delete(n)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (e) => {
  const keres = e.request;

  // Csak a sajat oldalunk lekereseit kezeljuk, es csak az olvasokat.
  if (keres.method !== 'GET') return;
  const url = new URL(keres.url);
  if (url.origin !== self.location.origin) return;

  // A bongeszo sajat ujratoltesei (Shift+Frissites) menjenek at rajtunk.
  if (keres.cache === 'no-store') return;

  // Oldalletoltes: mindig a halozat nyer. Egy magazinnal a friss tartalom
  // fontosabb, mint a par szazadmasodperc — a tar csak halo a vegen.
  if (keres.mode === 'navigate') {
    e.respondWith(
      (async () => {
        try {
          const valasz = await fetch(keres);
          // Keresesi parameterrel ne toltsuk tele a tarat valtozatokkal.
          if (!url.search) eltesz(e, OLDAL_TAR, keres, valasz, OLDAL_MAX);
          return valasz;
        } catch {
          return (
            (await caches.match(keres)) ??
            (await caches.match(OFFLINE)) ??
            new Response('Nincs kapcsolat.', {
              status: 503,
              headers: { 'Content-Type': 'text/plain; charset=utf-8' },
            })
          );
        }
      })(),
    );
    return;
  }

  // Hashelt fajlok: eloszor a tar. Ezek nem tudnak elavulni.
  if (orokre(url)) {
    e.respondWith(
      (async () => {
        const tarolt = await caches.match(keres);
        if (tarolt) return tarolt;
        const valasz = await fetch(keres);
        return eltesz(e, FAJL_TAR, keres, valasz, FAJL_MAX);
      })(),
    );
    return;
  }

  // Kepek, ikonok: a tarbol azonnal, kozben a hatterben frissul.
  if (lassanValtozo(url)) {
    e.respondWith(
      (async () => {
        const tarolt = await caches.match(keres);
        const halozat = fetch(keres)
          .then((v) => eltesz(e, FAJL_TAR, keres, v, FAJL_MAX))
          .catch(() => tarolt);
        return tarolt ?? halozat;
      })(),
    );
    return;
  }

  // A kereso indexe: online mindig a friss, offline ami megvan. Egy elavult
  // index rosszabb a hianyzonal — nem letezo cikkekre mutatna.
  if (url.pathname.startsWith('/pagefind/')) {
    e.respondWith(
      (async () => {
        try {
          const valasz = await fetch(keres);
          return eltesz(e, FAJL_TAR, keres, valasz, FAJL_MAX);
        } catch {
          return (await caches.match(keres)) ?? Response.error();
        }
      })(),
    );
    return;
  }

  // Minden mas (rss.xml, sitemap): maradjon a bongeszo dolga.
});

/* ----------------------------------------------------------- ertesitesek */

/**
 * Megerkezett egy jelzes uj cikkrol.
 *
 * A kuldott uzenet URES: a szoveget innen kerjuk le. Igy a kuldo oldalon nem
 * kell tartalmat titkositani, aminek minden hibaja nema lenne. Cserebe itt
 * halozat kell — de ha eppen nincs, akkor a jelzes sem erkezett volna meg.
 *
 * A bongeszo MEGKOVETELI, hogy minden push utan lassuk is valamit. Ha a
 * lekeres elhasal, ezert megy ki egy altalanos ertesites a semmi helyett.
 */
self.addEventListener('push', (e) => {
  e.waitUntil(
    (async () => {
      let adat = null;
      try {
        const v = await fetch('/notifications.json?t=' + Date.now(), { cache: 'no-store' });
        if (v.ok) adat = await v.json();
      } catch {
        /* marad az altalanos szoveg */
      }

      await self.registration.showNotification(adat?.cim ?? 'Új cikk a Zöldkocsin', {
        body: adat?.felvezeto ?? 'Koppints az olvasáshoz.',
        icon: '/icon-192.png',
        badge: '/icon-badge.png',
        image: adat?.kep,
        lang: 'hu',
        // Egy cikkhez egy ertesites: ha kettot kuldenenk, a masodik
        // felulirja az elsot ahelyett, hogy gyulnenek a zarolasi kepernyon.
        tag: 'zk-uj-cikk',
        renotify: true,
        data: { url: adat?.url ?? '/' },
      });
    })(),
  );
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const cel = e.notification.data?.url ?? '/';

  e.waitUntil(
    (async () => {
      // Ha a lap mar nyitva van valahol, azt hozzuk elo — ne nyiljon minden
      // ertesitesre egy ujabb ablak.
      const ablakok = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });

      for (const ablak of ablakok) {
        if (new URL(ablak.url).origin !== self.location.origin) continue;
        await ablak.focus();
        if ('navigate' in ablak) await ablak.navigate(cel);
        return;
      }

      await self.clients.openWindow(cel);
    })(),
  );
});
`;

export const GET: APIRoute = () =>
  new Response(sw, {
    headers: {
      'Content-Type': 'text/javascript; charset=utf-8',
      // A service workert magat soha nem szabad sokaig eltenni: ez az a fajl,
      // amin keresztul minden mas frissulne.
      'Cache-Control': 'no-cache',
    },
  });
