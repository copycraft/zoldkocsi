import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildConfig } from 'payload';
import { sqliteAdapter } from '@payloadcms/db-sqlite';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import { hu } from '@payloadcms/translations/languages/hu';

import { Users } from './collections/Users';
import { Media } from './collections/Media';
import { Videok } from './collections/Videok';
import { Tests } from './collections/Tests';
import { Articles } from './collections/Articles';

const dirname = path.dirname(fileURLToPath(import.meta.url));

/** Üres string is számítson hiányzónak, ne "" hostnévnek. */
const SERVER_URL = process.env.PAYLOAD_PUBLIC_SERVER_URL || undefined;

/**
 * Az adatbázis fájlja.
 *
 * Két dolgot kell itt elintézni, és mindkettő csak futtatva derült ki:
 *
 * 1. A mappát MAGUNKNAK kell létrehozni. Ha nincs meg, az SQLite egy
 *    beszédtelen 14-es hibával áll meg ("unable to open database file").
 * 2. A file: URL-ben a Windows visszaperjele nem jó, ezért előreperjelre
 *    cseréljük — és abszolút útvonalat adunk, hogy ne a futtatókönyvtártól
 *    függjön, hova kerül az adatbázis.
 */
const ADAT_MAPPA = path.resolve(process.env.ADAT_MAPPA || './adat');
fs.mkdirSync(ADAT_MAPPA, { recursive: true });

const ADATBAZIS = 'file:' + path.join(ADAT_MAPPA, 'zoldkocsi.sqlite').replace(/\\/g, '/');

export default buildConfig({
  // Üresen hagyva a Payload relatív URL-eket használ, és az admin bármelyik
  // hostnéven működik (IP, saját tunnel, több domain). Ha be van állítva, a
  // CSRF-ellenőrzés is ehhez a címhez kötődik — rossz érték esetén a
  // bejelentkezés hasal el, ezért inkább üres az alapértelmezés.
  serverURL: SERVER_URL,
  csrf: SERVER_URL ? [SERVER_URL] : [],
  cors: SERVER_URL ? [SERVER_URL] : [],

  admin: {
    user: Users.slug,
    meta: {
      titleSuffix: ' — Zöldkocsi szerkesztő',
    },
  },

  collections: [Tests, Articles, Media, Videok, Users],

  // Required by Payload, but no collection uses a richText field:
  // article bodies are Markdown in a code field, so the content stays portable.
  editor: lexicalEditor({}),

  /**
   * SQLite, egyetlen fájlban.
   *
   * Korábban Postgres volt, külön konténerben. Egy szerkesztőhöz az sok:
   * az egyidejű írás nem kérdés, a mentés viszont így egy fájlmásolás, és a
   * publikálási láncból kiesik a „előbb indítsd el az adatbázist" lépés.
   *
   * A fájl a tartós tárolón él (ADAT_MAPPA, a konténerben /data). Ha ez
   * hiányozna, a konténer minden újratelepítéskor üres adatbázissal jönne
   * fel — ezért nem alapértelmezés a futtatókönyvtár.
   */
  db: sqliteAdapter({
    client: {
      url: ADATBAZIS,
    },
    // A sémát a Payload hozza létre induláskor; külön migrációs lépés nélkül.
    push: true,
  }),

  secret: process.env.PAYLOAD_SECRET || '',

  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },

  // Hungarian admin UI.
  i18n: { supportedLanguages: { hu }, fallbackLanguage: 'hu' },

  sharp: (await import('sharp')).default,
});
