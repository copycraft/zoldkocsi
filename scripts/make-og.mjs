/**
 * Megosztóképek generálása cikkenként.
 *
 *   node scripts/make-og.mjs      (a build automatikusan futtatja)
 *
 * Amikor valaki belinkeli a cikket Messengerbe, Facebookra vagy Slackbe,
 * ez a kép jelenik meg: a cikk saját fotója, alatta egy sötét sávban a
 * Zöldkocsi felirat. Így a link ránézésre a laphoz tartozik — pusztán a
 * fotó ezt nem mondaná el.
 *
 * A felirat a VALODI Space Groteskbol van renderelve (scripts/og-wordmark.png),
 * nem hasonlo betuvel rajzolva.
 */
import sharp from 'sharp';
import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const W = 1200;
const H = 630;
const BAR = 132; // a sötét sáv magassága
const LIME = 4; // vékony lime él a sáv tetején (§42)
const PAD = 56;

const CONTENT = ['src/content/articles', 'src/content/tests'];
const OUT = 'public/og';
const WORDMARK = 'scripts/og-wordmark.png';

/**
 * A hero képének útvonala a frontmatterből. Nem teljes YAML-elemzés: a
 * frontmattert mi magunk írjuk ki (cms/src/lib/export.ts), a szerkezete
 * kiszámítható, és egy egész YAML-könyvtárat behúzni ezért túlzás lenne.
 */
function heroPath(markdown, dir) {
  const m = markdown.match(/^hero:\s*\r?\n\s+src:\s*"?([^"\r\n]+)"?/m);
  if (!m) return null;
  return path.resolve(dir, m[1].trim());
}

async function buildCard(heroFile, out) {
  const wordmark = await sharp(WORDMARK)
    .resize({ height: 52 })
    .toBuffer();
  const wm = await sharp(wordmark).metadata();

  // A sáv és a lime él egyetlen SVG-ként: kevesebb kompozit lépés.
  const bar = Buffer.from(
    '<svg width="' + W + '" height="' + BAR + '">' +
      '<rect width="' + W + '" height="' + BAR + '" fill="#0B1115"/>' +
      '<rect width="' + W + '" height="' + LIME + '" fill="#B8D94E"/>' +
      '</svg>',
  );

  await sharp(heroFile)
    .resize(W, H, { fit: 'cover', position: 'attention' })
    .composite([
      { input: bar, top: H - BAR, left: 0 },
      {
        input: wordmark,
        top: H - BAR + Math.round((BAR - wm.height) / 2),
        left: PAD,
      },
    ])
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(out);
}

await mkdir(OUT, { recursive: true });

let made = 0;
let skipped = 0;

for (const dir of CONTENT) {
  let files = [];
  try {
    files = (await readdir(dir)).filter((f) => f.endsWith('.md'));
  } catch {
    continue;
  }

  for (const file of files) {
    const slug = file.replace(/\.md$/, '');
    const md = await readFile(path.join(dir, file), 'utf8');
    const hero = heroPath(md, dir);

    if (!hero) {
      console.warn('kihagyva (nincs hero): ' + slug);
      skipped++;
      continue;
    }

    try {
      await buildCard(hero, path.join(OUT, slug + '.jpg'));
      console.log('og/' + slug + '.jpg');
      made++;
    } catch (err) {
      console.warn('kihagyva (' + err.message + '): ' + slug);
      skipped++;
    }
  }
}

console.log('\n' + made + ' megosztókép, ' + skipped + ' kihagyva.');
