# A régi Cloudflare Worker

Ez az értesítésküldő **korábbi** változata: Cloudflare Workerben futott, D1
adatbázissal és Cron Triggerrel.

**Már nem ez a működő változat.** Az értesítés átköltözött a lap saját
kiszolgálójába: [`server/ertesites.mjs`](../server/ertesites.mjs). Ott egy
folyamatban fut a lappal, ezért nem kell hozzá se külön domain, se CORS.

Azért maradt itt, mert **amíg a Threedify-os változat nincs élesben
ellenőrizve, ez szolgál ki**. Ha az új bizonyítottan megy:

1. a Cloudflare felületén töröld a `zoldkocsi-ertesites` Workert és a hozzá
   tartozó D1 adatbázist,
2. töröld ezt a mappát.

A VAPID kulcspár **ugyanaz** marad — ezért a meglévő feliratkozások az
átállás után is érvényesek maradnának. A feliratkozások sorai viszont a D1-ben
vannak, és nem költöznek át maguktól: átállás után a felhasználóknak újra meg
kell nyomniuk a gombot.
