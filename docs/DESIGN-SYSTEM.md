# Dizájnrendszer a kódban

A forrás: `Zoldkocsi — Visual Theme & Design System.md`. Ez a lap csak azt mondja
meg, hol él a kódban, és hol tértünk el tudatosan.

## Tokenek

Minden token egy helyen van: `src/styles/global.css`, a `@theme` blokkban.
A komponensek szemantikus nevet használnak, soha nem hexát.

| Token | Érték | Osztály |
| --- | --- | --- |
| `--color-bg` | `#0B1115` | `bg-bg` |
| `--color-surface` | `#121A20` | `bg-surface` |
| `--color-surface-2` | `#19232A` | `bg-surface-2` |
| `--color-text` | `#F0F2F1` | `text-text` |
| `--color-secondary` | `#9BA7AC` | `text-secondary` |
| `--color-muted` | `#657278` | `text-muted` |
| `--color-lime` | `#B8D94E` | `text-lime` / `bg-lime` |
| `--color-lime-dark` | `#8FAF32` | `text-lime-dark` |
| `--color-blue` | `#4E7185` | `text-blue` |
| `--color-border` | `#28343A` | `border-border` |
| `--color-border-light` | `#33424A` | `border-border-light` |
| `--color-success/warning/error/info` | §40 | `text-success` … |

## Típusskála (§8)

A Display és a H1 `clamp()`-pel mozog a spec mobil és desktop határai között,
nem töréspontnál ugrik.

| Osztály | Méret | Sortáv | Betűköz |
| --- | --- | --- | --- |
| `text-display` | 40 → 64px | 1.06 | −0.035em |
| `text-h1` | 32 → 52px | 1.10 | −0.03em |
| `text-h2` | 28 → 36px | 1.15 | −0.02em |
| `text-h3` | 22px | 1.25 | — |
| `text-small` | 13px | 1.4 | — |
| `text-meta` | 12px | 1.4 | 0.08em |

## Saját utilityk

| Utility | Mit ad | Szakasz |
| --- | --- | --- |
| `container-editorial` | 1200 px + oldalmargó | §11 |
| `container-read` | 760 px olvasási szélesség | §31 |
| `label-editorial` | 10px / 700 / 0.08em / nagybetűs | §23, §47 |
| `figure-data` | nagy mérési szám, fix szélességű számjegyek | §28 |
| `tag-zk` | átlátszó, vékony keretes címke | §24 |
| `btn-primary` | kitöltött lime gomb, `#11160C` szöveggel | §25 |
| `btn-secondary` | átlátszó, keretes gomb | §26 |
| `input-zk` | űrlapmező lime fókuszkerettel | §38, §39 |
| `hero-grid` | 40×40px technikai rács, 0.018 alfa | §18 |
| `prose-zk` | a cikktörzs teljes tipográfiája | §31, §34–36, §42 |

## Komponensek és szakaszok

| Fájl | Szakasz |
| --- | --- |
| `components/Nav.astro` | §15, §16, §51, §57 |
| `components/ArticleCard.astro` | §21, §22, §52, §54 |
| `components/CardGrid.astro` | §43, §52 |
| `components/SectionHeader.astro` | §42, §47 |
| `components/CategoryLabel.astro` | §23, §47, §54, §69 |
| `components/Tag.astro` | §24 |
| `components/ArticleMeta.astro` | §33 |
| `components/DataFigure.astro` | §28, §4.9 |
| `components/TestResult.astro` | §29 |
| `components/Footer.astro` | §48, §49 |
| `layouts/Article.astro` | §30–35, §68 |
| `pages/index.astro` | §17, §18, §44, §45, §46, §71 |
| `pages/tesztek/index.astro` | §37 |
| `pages/[category]/index.astro` | §59 |
| `pages/404.astro` | §60 |

## A három szín szerepe

- **Lime (§69):** amit *mi* mértünk, ami *aktív*, és a művelet. A mérési számok,
  az aktív menüpont, az elsődleges gomb, a logó második fele, a fókuszgyűrű.
- **Kék (§4.9):** gyári és technikai adat — WLTP, gyári hatótáv, ár, akkukapacitás.
  Így ránézésre elválik, mit állít a gyártó és mit mértünk mi.
- **Szürkék:** minden más. A cél a §5-ben leírt 3–5% lime-arány.

## Hover (§22, §54)

```
alap:   85%-os cím · szürke rovatcímke · sima kép
hover:  teljes fényű cím · lime rovatcímke · 1.02 kép · világosabb keret
```

Ennyi. Nincs felfelé úszó kártya, nincs izzó keret, nincs nagy nagyítás.

## Amit a rendszer tilt

| Tilos | Szakasz |
| --- | --- |
| `backdrop-filter` / üveghatás | §57 |
| izzás, színes `box-shadow` | §56 |
| dekoratív színátmenet | §55 |
| 7px feletti lekerekítés tartalmi kártyán | §13 |
| árnyék sima kártyán (keret helyette) | §14 |
| nagybetűs címsor | §9 |
| emoji ikonként | §41 |

Ezeket a `npm run build` nem ellenőrzi — kódolvasásnál figyelj rájuk.

## Tudatos eltérések a specifikációtól

1. **Menüpontok.** A §15 és §51 felsorolja az „Autók" és „Technika" rovatot is.
   Ezek nincsenek a tartalommodellben, és halott linkeket nem teszünk ki, ezért a
   menü az öt valódi rovatot tartalmazza. Ha megszületik a rovat, vedd fel a
   `src/lib/taxonomy.ts`-be, és a menü magától követi.
2. **Kártyacím alapszíne.** A §54 példája szürke címet ír hoverig, a §4.4 viszont
   az elsődleges szövegszínhez sorolja a cikkcímeket. A kettő között a cím 85%-os
   fényerőn áll, és hoverre megy teljesre — így megvan a §54 szerinti különbség
   anélkül, hogy a címek fakók lennének.
3. **Cikktörzs linkje aláhúzott.** A §27 szerint nem kell minden linket aláhúzni;
   futó szövegben viszont a §62 miatt nem elég a szín önmagában, ezért a `prose-zk`
   linkjei aláhúzottak. A navigáció és a kártyák linkjei nem azok.
