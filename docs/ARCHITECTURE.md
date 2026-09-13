# Architektúra

Miért ezek a döntések, és mikor kell újragondolni őket.

## A kiindulás

A Zoldkocsi magazin: sok fotó, sok szöveg, erős tipográfia, szerkezetbe rendezett
mérési adatok, magyar közönség, alig van interaktivitás. Nincs bejelentkezés,
nincs személyre szabott hírfolyam, nincs fizetőkapu. Ez a profil egyetlen
válaszra mutat: **előre legenerált HTML.**

## 1. Astro, nem Next.js

A cikkoldalnak nincs szüksége kliensoldali JavaScriptre. Az Astro alapból nem is
küld. A Next.js viszont React-futtatókörnyezetet tölt be minden oldalon, akkor is,
ha semmi nem változik a képernyőn.

- Astro: build időben lefut a komponens, a böngésző HTML-t kap
- Next.js: a böngésző letölti a Reactet, és újrafuttatja a komponenst az olvasó telefonján

Egy magazinnál a második tiszta veszteség: a cikk szövege nem fog megváltozni.

**Mikor váltsunk Next.js-re:** ha lesz olvasói fiók, személyre szabott hírfolyam
vagy fizetőkapu. A szerkesztőség + mérési adatbázis nem ez.

Interaktivitáshoz nem kell váltani: egy React/Svelte komponens beszúrható
szigetként (`client:visible`), és csak az az egy widget küld JS-t.

## 2. A mérés strukturált adat, nem szöveg

Ez a legfontosabb döntés, és a legdrágább lenne utólag meghozni.

A `src/content.config.ts` a mérést mezőkben tárolja:

```ts
consumption: { real: 18.4, wltp: 16.1 }
range:       { real: 438, claimed: 590 }
charging:    { tenToEighty: 34, peakKw: 205 }
```

Egy forrásból ebből lesz:

| Kimenet | Hol |
| --- | --- |
| Valós mérés blokk | `src/components/TestResult.astro` (§29) |
| Összehasonlító táblázat | `src/pages/tesztek/index.astro` (§37) |
| Főoldali mérési sáv | `src/pages/index.astro` (§71) |
| `Review` + `Car` JSON-LD | `src/lib/seo.ts` |
| Később: szűrhető EV-adatbázis | ugyanezekből a mezőkből |

Ha a számok csak a szövegben lennének, ezek egyike sem működne, és utólag
rich textből kibányászni őket fájdalmas.

## 3. A CMS Markdownt ír fájlba, nem API-t szolgál ki

Publikáláskor a Payload kiír egy `.md` fájlt a `src/content/` alá, majd buildet indít.

Miért nem API-loader:

- a `.md` fájl ugyanaz a formátum, amit a repó eleve épít, tehát `npm run build`
  működik akkor is, ha a Postgres áll
- minden publikálás egy git-diff: olvasható, visszaállítható, látszik ki mit írt
- nincs hálózati hop, nincs token, nincs cache-érvénytelenítés a CMS és a build között

A kód: `cms/src/lib/export.ts`.

## 4. A build otthon fut, a kiszolgálás a Cloudflare Pagesen

Az originál fotók a szegedi gépen vannak. A `sharp` helyi lemezről olvassa őket,
így a képfeldolgozás ingyen van — nincs futásidejű képszolgáltatás, nincs CPU-költség
kérésenként. CI-be feltölteni a RAW fájlokat lassú és értelmetlen lenne.

A kimenet viszont csak fájlok, tehát a Pages szolgálja ki: nincs támadási felület,
nincs nyitott port, nincs sávszélesség-plafon, és egy szegedi áramszünet nem viszi
le az oldalt — csak publikálni nem tudsz addig.

**Amire figyelni kell:** a Pages egy deployban **20 000 fájlt** engedélyez, és minden
képváltozat egy fájl. Ezért a `astro.config.mjs`-ben három szélesség van, nem hat.
A `scripts/deploy.sh` figyelmeztet 19 000 fájl fölött; onnantól a képek R2-be költöznek.

## 5. Az admin tunnelen jön be

`cloudflared` kifelé épít kapcsolatot, tehát nincs port nyitva a routeren, és
nem kell statikus IP sem. Cloudflare Access engedi be a szerkesztőt.

A `zoldkocsi.hu` **nincs** ide irányítva — azt a Pages szolgálja ki.

## 6. Tipográfia: két subset, kézzel

A dizájn tipográfiára épül, tehát a font a második legnagyobb teljesítménytétel a
képek után.

- két betűtípus × két subset (`latin`, `latin-ext` — az `ő` és az `ű` itt van)
- változó betűtípus (variable font), egy fájl az összes vastagsághoz
- csak a display font van `preload`-olva: az a headline, ami az LCP elem
- `size-adjust` + `ascent-override` a fallbackre, hogy a betűcsere ne mozdítsa el
  a 68 pixeles címsort

A Google Fonts CDN-je egy plusz kapcsolat és egy renderelést blokkoló CSS-kérés
lenne — ezért önkiszolgáló. A `scripts/sync-fonts.mjs` másolja be a fájlokat.

## 7. Keresés: Pagefind

Build időben készül statikus index a `dist/`-ből. Nincs backend, nincs API-kulcs,
kezeli a magyar ékezeteket. A kereső JS csak a `/kereses/` oldalon töltődik be,
tehát a többi oldal nem fizet érte.

## Amit tudatosan nem csináltunk

| Nem | Miért |
| --- | --- |
| Világos/sötét témaváltó | a dizájn csak sötét (§4) — nincs FOUC, nincs duplázott token |
| Tailwind typography plugin | a `prose-zk` utility pontosan a §34–36 szabályokat valósítja meg |
| Kliensoldali állapotkezelő | nincs kliensoldali állapot |
| Sütis analitika | a süti-sáv rontja az LCP-t és a bizalmat; cookieless analitika kell |
| Képszolgáltatás futásidőben | statikus oldalnál ingyen van build időben |

## Ahol a következő szűk keresztmetszet lesz

1. **Reklámszkriptek.** Ha jön Ad Manager, az egyedül képes elrontani az összes
   fenti mutatót. Fix magasságú helyeket kell fenntartani, és a hajtás alatt
   lazy-n betölteni.
2. **Pages fájllimit**, ahogy nő az archívum → képek R2-be.
3. **Build időtartam** 500+ cikknél → az Astro cache-eli a feldolgozott képeket,
   így csak az új fotók kerülnek pénzbe; ha mégis sok, `--concurrency` hangolás.
