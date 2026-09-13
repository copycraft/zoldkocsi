# Élesítés

Két külön dolgot teszünk ki, két külön útvonalon:

```
zoldkocsi.hu        →  Cloudflare Pages   →  statikus HTML, az olvasóknak
admin.zoldkocsi.hu  →  Cloudflare Tunnel  →  a Payload a gépeden, csak neked
```

A gépeden nem nyílik port. A tunnel kifelé épít kapcsolatot.

---

## 0. Mi kell hozzá

- Cloudflare-fiók (ingyenes elég)
- a `zoldkocsi.hu` domain a Cloudflare-en (névszerverek átállítva)
- Docker a gépen
- ez a repó a gépen

---

## 1. Bejelentkezés a Cloudflare-be

```bash
npx wrangler login
```

Böngészőt nyit, ott engedélyezed. Ezt neked kell megtenned — jelszót, fiókot senki más nem ad meg helyetted.

Ellenőrzés:

```bash
npx wrangler whoami
```

---

## 2. A weboldal kitétele

Egyszeri projektlétrehozás:

```bash
npx wrangler pages project create zoldkocsi --production-branch=main
```

Utána bármikor:

```bash
npm run deploy
```

Ez buildel, majd feltölti a `dist/`-et. Csak a megváltozott fájlokat tölti fel, tehát másodpercek.

Először egy `zoldkocsi.pages.dev` címet kapsz. A saját domaint a Cloudflare felületén add hozzá: **Workers & Pages → zoldkocsi → Custom domains → Set up a custom domain** → `zoldkocsi.hu`, majd ugyanígy a `www.zoldkocsi.hu`. A TLS és a HTTP/3 magától jön.

> Amíg nincs saját domain, a kanonikus URL-ek és a sitemap a `zoldkocsi.hu`-ra mutatnak. Ha a pages.dev címen akarod kipróbálni:
> ```bash
> SITE_URL=https://zoldkocsi.pages.dev npm run deploy
> ```

---

## 3. Az admin kitétele (tunnel)

A Cloudflare **Zero Trust** felületén:

1. **Networks → Tunnels → Create a tunnel** → típus: *Cloudflared* → név: `zoldkocsi-szeged`
2. Másold ki a tokent, tedd az `infra/.env`-be `TUNNEL_TOKEN=` néven
3. **Public hostname** a tunnelhez:

| Mező | Érték |
| --- | --- |
| Subdomain | `admin` |
| Domain | `zoldkocsi.hu` |
| Service | `http://cms:3001` |

4. **Access → Applications → Add an application → Self-hosted**
   - Application domain: `admin.zoldkocsi.hu`
   - Policy: *Allow* → *Include* → *Emails* → a saját e-mail-címed

Ezzel bárki más Cloudflare-bejelentkezést kap, és soha nem ér el a gépig.

---

## 3/b. Vagy: csak helyi hálózaton (tunnel nélkül)

Ha nem akarsz publikus admint, ez a legegyszerűbb út. Az `infra/.env`-ben:

```
CMS_BIND=0.0.0.0
PUBLIC_URL=
```

Majd:

```bash
docker compose -f infra/docker-compose.yml stop cloudflared
docker compose -f infra/docker-compose.yml up -d cms
```

Az admin ezután a `http://<szerver-ip>:3001/admin` címen érhető el a LAN-ról.

A `PUBLIC_URL` üresen hagyása itt nem stílus kérdése: enélkül a Payload abszolút
URL-t várna, és IP-címen CSRF-hibára futna a bejelentkezés.

> **Amit tudni kell:** ezzel a helyi hálózat MINDEN gépe eléri az admint, és
> az egyetlen védelem a Payload saját bejelentkezése. Otthoni hálózaton ez
> ésszerű. Ne told ki portátirányítással az internetre — ha kívülről is kell,
> akkor tunnel + Access, vagy Tailscale.

A publikálás ettől függetlenül működik: a szerver **kifelé** tölti fel a kész
oldalt a Cloudflare Pagesre, nem befelé fogad kérést.

## 4. A gép beindítása

```bash
cp infra/.env.example infra/.env
```

Töltsd ki:

```bash
openssl rand -hex 24   # POSTGRES_PASSWORD
openssl rand -hex 32   # PAYLOAD_SECRET
```

Majd:

```bash
cd infra
docker compose up -d
docker compose logs -f cms
```

Első belépéskor a Payload kéri az első szerkesztő létrehozását.

> **Fejlesztés közben** a Postgres egy különálló konténerben fut az 5433-as porton
> (`docker run --name zoldkocsi-postgres ...`), és a `cms/.env` arra mutat. Éles
> üzemben a compose hozza a sajátját — a kettőt ne keverd, mert két külön adatbázis.

---

## 5. Automatikus publikálás

Az `infra/.env`-ben:

```
DEPLOY_COMMAND=npm run deploy
```

Publikálás után a CMS 10 másodperc késleltetéssel elindítja a buildet és a feltöltést (három egymás utáni mentés egy deployt jelent). Leválasztva fut, tehát az admin nem vár rá.

---

## 6. Az admin appként az asztalra

Nincs natív alkalmazás, de a szerkesztő telepíthető:

- **Chrome / Edge:** nyisd meg az `admin.zoldkocsi.hu`-t → a címsor jobb szélén a telepítés ikon (vagy ⋮ → *Cast, save and share* → *Install page as app*)
- **iPhone / iPad:** Safari → Megosztás → *Add to Home Screen*
- **Android:** Chrome → ⋮ → *Telepítés*

Saját ablakot kap, saját ikonnal, böngészősáv nélkül. A `cms/src/app/manifest.ts` írja le.

---

## 7. Mentés

```bash
crontab -e
```

```
0 3 * * *  /srv/zoldkocsi/infra/backup.sh
```

Elmenti a Postgres dumpot és az eredeti fotókat az `infra/backups/` alá, 14 napot tart meg. **Ezt tovább kell tolni a gépről** másik gépre vagy felhőbe (`restic`, `rclone`).

| Menteni kell | Nem kell |
| --- | --- |
| Postgres dump | `dist/` |
| `src/assets/uploads/` (eredeti fotók) | `node_modules/` |
| `src/content/` (gitben is van) | feldolgozott képváltozatok |

---

## Napi parancsok

| Mit akarsz | Parancs |
| --- | --- |
| Kézzel kirakni az oldalt | `npm run deploy` |
| Mindent újraexportálni a DB-ből | `cd cms && npm run export` |
| Markdownt visszatölteni a CMS-be | `cd cms && npm run import` |
| Fontokat frissíteni | `npm run fonts` |
| Adatbázist menteni | `infra/backup.sh` |

---

## Korlátok, amiket figyelni kell

| Korlát | Most | Mi a teendő, ha közelít |
| --- | --- | --- |
| Pages: 20 000 fájl / deploy | **261** | képek R2-be |
| Pages: 25 MiB / fájl | max 171 KB | — |
| Pages: sávszélesség | korlátlan | — |
| Build idő | ~4 s | a feldolgozott képek cache-elődnek |

---

## Hibakeresés

| Tünet | Hol nézd |
| --- | --- |
| Nem jön be az admin | `docker compose logs cloudflared` |
| Bejön, de 502 | `docker compose logs cms` |
| Publikálás után nem frissül az oldal | `docker compose logs cms` → „deploy elindítva" |
| Deploy hibára fut | futtasd kézzel: `npm run deploy` |
| Kép nem jelenik meg | ott a fájl a `src/assets/uploads/`-ban? |
| Build panaszkodik a frontmatterre | `cd cms && npm run export` újraírja a fájlokat |
