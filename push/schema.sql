-- Az értesítésküldő adatbázisa.
--
--   npx wrangler d1 execute zoldkocsi-ertesites --remote --file=schema.sql

CREATE TABLE IF NOT EXISTS feliratkozok (
  -- A push-szolgáltató címe. Böngészőnként és eszközönként külön van, és ez
  -- azonosít: ezért ez a kulcs, nem valami saját azonosító.
  endpoint   TEXT PRIMARY KEY,
  p256dh     TEXT NOT NULL,
  auth       TEXT NOT NULL,
  letrehozva TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Egyszerű kulcs-érték tár. Egyetlen sor él benne: melyik volt az utolsó
-- cikk, amiről már szóltunk.
CREATE TABLE IF NOT EXISTS allapot (
  kulcs TEXT PRIMARY KEY,
  ertek TEXT NOT NULL
);
