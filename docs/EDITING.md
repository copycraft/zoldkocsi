# Cikkírás az adminban

`https://admin.zoldkocsi.hu` — Cloudflare Access kér belépést, utána a szerkesztő
a szegedi gépen fut. Telefonról is működik.

## A folyamat

1. **Tartalom → Tesztek** vagy **Cikkek** → *Új létrehozása*
2. Cím, felvezető, szöveg (Markdown), borítókép
3. Tesztnél: az autó adatai és a **valós mérés** — ezek külön mezők, nem a szövegben
4. *Mentés vázlatként* ameddig dolgozol rajta — a vázlat nem kerül ki az oldalra
5. **Közzététel** → a rendszer kiír egy Markdown-fájlt, majd ~10 másodperc után
   elindítja a buildet és feltölti. Nem kell megvárnod.

Ha rögtön ki akarod rakni, vagy nem indult el a deploy:

```bash
npm run deploy
```

## Amit nem kell kitöltened

| Mező | Honnan lesz |
| --- | --- |
| URL-slug | a címből, ékezet nélkül: „Töltés” → `toltes` |
| Olvasási idő | a szöveg hosszából (kb. 200 szó/perc) |
| Képváltozatok | a build készíti AVIF/WebP formátumban |
| Olvasási idő, dátumformátum, számformátum | magyar formázás automatikus |

A slugot **megjelenés után ne írd át** — a régi link megszűnik, és a Google is
elveszíti az oldalt.

## Markdown-puska

A szöveg mezőbe ez megy. Stílust soha nem kell megadnod: a téma adja.

| Amit írsz | Ami lesz belőle |
| --- | --- |
| `## Alcím` | nagy alcím, Space Grotesk |
| `### Kisebb alcím` | kisebb alcím |
| `**vastag**` | kiemelt, világos szöveg |
| `*dőlt*` | dőlt |
| `[szöveg](https://…)` | lime link, aláhúzva |
| `> Idézet` | lime vonallal kiemelt idézet |
| `- elem` | felsorolás |
| `1. elem` | számozott lista |
| `---` | vékony elválasztó vonal |
| `` `kód` `` | kiemelt kódrészlet |

Táblázat:

```markdown
| Mérés | Elroq 85 | BMW i4 |
| --- | --- | --- |
| Valós fogyasztás | 17,1 kWh | 18,4 kWh |
| Valós hatótáv | 451 km | 438 km |
```

A táblázat automatikusan megkapja a szürke fejlécet, a vékony kereteket és a
számokhoz a fix szélességű számjegyeket.

### Két buktató

**Az elválasztó vonal elé tegyél üres sort.** Ha a `---` közvetlenül egy
szövegsor alatt áll, a Markdown nem vonalnak veszi, hanem **címmé alakítja a
fölötte lévő sort**:

```markdown
Ez a bekezdés óriási címsorrá válik.
---

Ez viszont jó:

Ez marad bekezdés.

---
```

**Egy `#` nem baj.** A cikk címét (H1) a rendszer teszi ki a szerkesztőben
megadott Cím mezőből. Ha a szövegbe is írsz `# Valamit`, abból magától alcím
lesz — nem lesz belőle két főcím az oldalon.

## Kép a szövegbe

**Húzd bele a képet a szövegmezőbe**, oda, ahová szeretnéd. Feltöltődik a Képek
közé, és a hivatkozás a kurzor helyére kerül. Képernyőképnél gyorsabb a
vágólap: **Ctrl+V** ugyanúgy működik, nem kell előbb fájlba mentened.

Beszúrás után az alt szöveg **ki van jelölve** — gépelj rá rögtön:

```markdown
![Mi látszik a képen](kep.jpg)
```

- A szögletes zárójelben az **alt szöveg**: mi látszik a képen. Ez kötelező,
  képernyőolvasóknak és a Google-nek szól. Ne azt írd, hogy „kép”.
- Ha **képaláírást** is szeretnél, írd a fájlnév után idézőjelbe. Ez jelenik
  meg a kép alatt, olvasóknak:

```markdown
![Fiat Topolino a parkolóban](kep.jpg "Fotó: Stellantis Media")
```

A build ebből lekerekített képet csinál, alatta a képaláírással, és
automatikusan legyártja a kisebb változatokat is. A kép kattintásra
kinagyítható.

> A kép a saját bekezdésében legyen, egyedül. Behúzásnál ezt a szerkesztő
> magától megoldja: üres sort tesz elé-mögé. Kézzel írt hivatkozásnál neked
> kell figyelned rá — ha szöveg is van vele egy sorban, a képaláírás és a
> keretezés elmarad.

Fájlnévvel nem kell foglalkoznod: az ékezetet és a szóközt a rendszer
lecseréli, és a végleges nevet írja be a szövegbe.

### Videó

Ugyanúgy megy, mint a kép: **húzd bele a szövegbe**. A lap lejátszót csinál
belőle, kezelőgombokkal, és a felirat ugyanoda kerül, mint a képaláírás.

```markdown
![Mi látszik a videón](film.mp4 "Videó: Zöldkocsi")
```

Két dolgot tarts észben:

- **Legfeljebb 24 MB.** A Cloudflare egyetlen fájlra 25 MiB-ot enged — ennél
  nagyobbat nem tudna kiszolgálni. A szerkesztő ezért már a feltöltésnél szól,
  nem a megjelenítésnél.
- **mp4 vagy webm.** A telefonok ezeket játsszák le mindenhol. A `.mov`
  (iPhone-felvétel) feltölthető, de asztali gépen nem mindenki látja —
  érdemesebb előtte mp4-re konvertálni.

A videó nem kap automatikus borítóképet: a lejátszó az első kockát mutatja.
Ha fontos, mivel kezdődik, vágd úgy, hogy az első pillanat is mutasson valamit.

### Korábban feltöltött kép újra

Nyisd meg a **Képek** (vagy **Videók**) közt, és a kép adatlapján ott a kész hivatkozás
**Másolás** gombbal. Ha a *Fotó forrása* ki van töltve, egy második változat
is megjelenik, amiben abból képaláírás lesz.

Ne gépeld át kézzel a fájlnevet: egy elgépelt név nem ad hibaüzenetet, csak
a kép nem jelenik meg a cikkben.

## Írás közben érdemes

- **Számokat magyar formában**: `18,4` és nem `18.4`
- **Mértékegység a szám mellé**: `18,4 kWh/100 km`
- **A felvezető két-három mondat** — ez megy a Google-be és a megosztásokba
- **Az alt szöveg mondja el, mi látszik**, ne azt, hogy „kép”
- **Ne írd bele a mérési számokat a szövegbe csak úgy** — ha mezőben vannak,
  megjelennek a mérésblokkban, az összehasonlító táblázatban és a Google
  találatban is. A szövegben magyarázd őket, ne közöld.

## Mérések: miért külön mezők

Amit egyszer beírsz a mérés mezőkbe, az négy helyen jelenik meg magától:

- a cikk tetején a **Valós mérés** blokkban
- a `/tesztek/` összehasonlító táblázatban
- a főoldal mérési sávjában
- a Google-nek szóló strukturált adatban (csillagos találat)

Ha ezek a számok csak a szövegben lennének, ebből egy sem működne.

## Kép

- fekvő, legalább **2000 px** széles
- az originál marad a gépen, a build készít belőle kis változatokat
- **Alt szöveg kötelező** (a képnél, nem a cikknél állítod)
- **Fotó forrása**: `Zoldkocsi`, vagy a gyártó neve

## Vázlat, időzítés, visszavonás

- **Vázlat**: nem kerül ki, csak az adminban látszik
- **Jövőbeli megjelenés dátuma**: a cikk csak a dátum utáni első buildnél jelenik meg
  (időzített megjelenéshez futtass egy napi `npm run deploy`-t)
- **Visszavonás**: állítsd vázlatra, majd `npm run deploy` — a következő buildből kimarad
- Minden publikálás egy git-diff a `src/content/` alatt, tehát utólag látszik,
  mi változott, és vissza is lehet állítani
