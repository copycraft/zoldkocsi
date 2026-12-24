/**
 * Indulás előtti előkészítés a konténerben.
 *
 * A szerkesztő két külön helyen dolgozik, és ezt fontos szétválasztani:
 *
 *   a KÓD      a Threedify munkapéldányából fut — ez minden telepítéskor
 *              kicserélődik, ide nem szabad adatot írni
 *   a TARTALOM a tartós tárolón lévő klónba megy (ADAT_MAPPA/repo) — ez éli
 *              túl az újratelepítést, és ebből megy a git push
 *
 * Ez a szkript gondoskodik róla, hogy a klón meglegyen és friss legyen,
 * mielőtt a szerkesztő elindul. Ha nincs tartós tároló beállítva, szól, de
 * nem állítja meg az indulást: a szerkesztő enélkül is használható, csak
 * minden újratelepítéskor újra kell majd klónoznia.
 */
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

// A saját gépen a beállítások a .env-ben vannak; a konténerben a Threedify
// adja őket környezeti változóként, és ott nincs ilyen fájl. Mindkettő rendben.
try {
  process.loadEnvFile('.env');
} catch {
  /* nincs .env — a környezeti változókból dolgozunk */
}

const futtat = promisify(execFile);

const ADAT_MAPPA = process.env.ADAT_MAPPA || './adat';
const REPO = process.env.TARTALOM_REPO || '';
const AG = process.env.TARTALOM_AG || 'main';

/** Ide klónozunk; a payload.config.ts és a lib/utak.ts is ezt várja. */
const KLON = process.env.ASTRO_ROOT || path.join(ADAT_MAPPA, 'repo');

const log = (s) => console.log('[bootstrap] ' + s);

async function git(args, cwd) {
  const { stdout } = await futtat('git', args, { cwd, maxBuffer: 10 * 1024 * 1024 });
  return stdout.trim();
}

async function fo() {
  await mkdir(ADAT_MAPPA, { recursive: true });

  // A tartalom helye már egy git-munkapéldány? Akkor nincs mit klónozni.
  // Ez a normális eset, amikor a szerkesztő a saját gépen fut: ott az
  // ASTRO_ROOT maga a repó. Klónozni csak konténerben kell, ahol a kód
  // cserélhető munkapéldányból jön, és a tartalomnak külön hely kell.
  if (existsSync(path.join(KLON, '.git'))) {
    log('a tartalom helye már git-munkapéldány: ' + KLON);
    return;
  }

  if (!REPO) {
    log('nincs TARTALOM_REPO, és a(z) ' + KLON + ' nem git-munkapéldány.');
    log('A szerkesztő elindul, de publikálni nem fog tudni. Lásd .env.example.');
    return;
  }

  log('klónozás: ' + REPO.replace(/\/\/[^@]*@/, '//<rejtve>@') + ' -> ' + KLON);
  await futtat('git', ['clone', '--branch', AG, REPO, KLON], { maxBuffer: 10 * 1024 * 1024 });

  // A commitokhoz kell szerző; enélkül a git megtagadja a commitot.
  await git(['config', 'user.name', process.env.GIT_NEV || 'Zoldkocsi szerkeszto'], KLON);
  await git(['config', 'user.email', process.env.GIT_EMAIL || 'szerkeszto@zoldkocsi.hu'], KLON);

  log('kész: ' + (await git(['log', '--oneline', '-1'], KLON)));
}

try {
  await fo();
} catch (hiba) {
  // Az indulást nem akasztjuk meg: jobb egy működő szerkesztő, amiből
  // publikálni nem lehet, mint egy el sem induló konténer.
  console.error('[bootstrap] nem sikerült: ' + (hiba?.message ?? hiba));
  console.error('[bootstrap] a szerkesztő elindul, de a publikálás nem fog működni.');
}
