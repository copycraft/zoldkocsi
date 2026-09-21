# Zoldkocsi

Független magyar elektromosautó-magazin. Valós fogyasztás, töltési idő, hatótáv.

**A lényeg egy mondatban:** a szerkesztőség a szegedi gépen fut, a weboldal pedig
előre legenerált HTML-fájlokból áll, amiket a Cloudflare szolgál ki — így a saját
adataid maradnak nálad, az olvasók viszont soha nem érik el a házi gépet.

---

## Hogyan áll össze

```
Szeged, otthoni gép (privát, nyitott port nélkül)          Nyilvános
┌──────────────────────────────────────────────┐
│  Payload 3 admin  ← admin.zoldkocsi.hu       │
│      + Postgres   (Cloudflare Tunnel)        │
│      + originál fotók                        │
│                                              │
│  publikálás → Markdown fájl → astro build    │
│                  ↓ sharp: AVIF/WebP          │
│               dist/  ───────────────────────────▶  Cloudflare Pages
└──────────────────────────────────────────────┘         zoldkocsi.hu
```

| Rész | Mi ez | Hol fut |
| --- | --- | --- |
| `src/` | Az Astro oldal: sablonok, komponensek, dizájn-tokenek | build időben |
| `src/content/` | A cikkek Markdownban — ezt írja a CMS | verziózva gitben |
| `cms/` | Payload 3 szerkesztőfelület | a szegedi gépen |
| `infra/` | Docker Compose, tunnel, mentés | a szegedi gépen |
| `dist/` | A kész statikus oldal | Cloudflare Pages |

Miért így: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

---

## Miért statikus

Kérésenként nem fut semmi. Nincs PHP-folyamat, nincs adatbázis-kapcsolat,
nincs sablonmotor — a szerver fájlokat ad ki a memóriából.

| | WordPress/PHP | Ez az oldal |
| --- | --- | --- |
| TTFB | 200–800 ms | 1–5 ms |
| Adatbázis-kérés / oldalletöltés | 30–60 | **0** |
| JS egy cikkoldalon | 90 kB+ | ~15 kB |
| Cikkoldal mérete (gzip) | — | **~5 kB** |

A munka nem tűnt el, csak átkerült a publikálás pillanatába, ahol senki nem várja.

---

## Indulás fejlesztéshez

Csak az oldalhoz (a CMS nem kell hozzá — a Markdown-fájlok elég):

```bash
npm install
npm run dev
```

Build és a kész fájlok megnézése:

```bash
npm run build
```

Utána a `dist/` egy sima HTML-mappa: meg lehet nyitni böngészőben szerver nélkül is.

A szerkesztőfelülethez:

```bash
cd cms && npm install
cp .env.example .env   # DATABASE_URI, PAYLOAD_SECRET
npm run dev            # http://localhost:3001/admin
```

---

## Napi használat

| Mit akarsz | Mit futtass |
| --- | --- |
| Cikket írni | `admin.zoldkocsi.hu` → Tartalom → Cikkek |
| Kézzel kirakni az oldalt | `npm run deploy` |
| Mindent újraexportálni a DB-ből | `cd cms && npm run export` |
| Fontokat frissíteni csomagfrissítés után | `npm run fonts` |
| Adatbázist menteni | `infra/backup.sh` |

---

## Telepíthető alkalmazás (PWA)

Az oldal felrakható a kezdőképernyőre, és korlátozottan offline is működik.

| Rész | Hol | Mit csinál |
| --- | --- | --- |
| Leíró | `src/pages/manifest.webmanifest.ts` | név, ikonok, színek, rovat-gyorsgombok |
| Service worker | `src/pages/sw.js.ts` | gyorsítótárazás és offline tartalék |
| Offline oldal | `src/pages/offline.astro` | ez jelenik meg, ha nincs háló és nincs tárolt másolat |
| Telepítés gomb | `src/components/Footer.astro` | csak akkor látszik, ha a böngésző felajánlja |

Mindkettő azért **végpont** és nem statikus fájl, mert generált: a manifestbe a
rovatok kerülnek be a taxonómiából, a workerbe pedig a build ideje
verzióbélyegnek.

**Mi működik offline:** amit az olvasó korábban megnyitott. Nem töltjük le előre
az egész lapot — egy magazin nőni fog, és egy növekvő letöltés az első
látogatást büntetné.

**Gyorsítótár-szabályok** (`sw.js.ts`): az oldalletöltésnél mindig a hálózat
nyer, a tár csak háló a végén — friss cikk fontosabb, mint pár ezredmásodperc.
A `/_astro/` és `/fonts/` tartalom-hashelt, azt örökre eltesszük. A keresőindex
mindig hálózatról jön: egy elavult index nem létező cikkekre mutatna.

Újragyártás, ha a logó vagy a dizájn változik:

```bash
npm run icons
```

```bash
npm run preview
```

```bash
npm run screenshots
```

A képernyőképek a telepítési ablakhoz kellenek, és futó előnézeti szervert
igényelnek. A méreteiknek egyezniük kell a manifestben megadottakkal.

---

## Dokumentáció

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — miért ezek a döntések, és mikor kell újragondolni
- [docs/EDITING.md](docs/EDITING.md) — hogyan írj cikket az adminban (Markdown-puska)
- [docs/DEPLOY.md](docs/DEPLOY.md) — a szegedi gép beállítása nulláról
- [docs/DESIGN-SYSTEM.md](docs/DESIGN-SYSTEM.md) — a dizájnrendszer és a kód kapcsolata

A dizájn forrása: `Zoldkocsi — Visual Theme & Design System.md`. A kódban a
komponensek kommentjei a szakaszszámokra hivatkoznak (pl. `§29`).

---

## Teljesítménykorlátok, amiket tartunk

| Mérték | Cél | Most |
| --- | --- | --- |
| JS egy cikkoldalon | < 20 kB | ~15 kB |
| LCP (mobil, 4G) | < 1,2 s | — |
| CLS | < 0,02 | fix képarányok mindenhol |
| INP | < 100 ms | nincs futó JS |

Ha ezek közül bármelyik elcsúszik, az szinte mindig új kliensoldali JS vagy egy
képarány nélküli kép miatt van.
