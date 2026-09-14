/**
 * lastmod a sitemaphez, a tartalomfájlok frontmatteréből.
 *
 * A @astrojs/sitemap magától csak <loc>-ot ír; a Google viszont a <lastmod>
 * alapján dönti el, mit érdemes újra bejárnia. Egy friss cikk így hamarabb
 * kerül be, egy változatlan pedig nem eszi a crawl-budgetet.
 *
 * Ez a fájl a buildelés ELŐTT fut (az astro.config.mjs tölti be), amikor az
 * `astro:content` még nem elérhető — ezért olvassuk közvetlenül a lemezt.
 * Nem teljes YAML-elemzés: a frontmattert mi magunk írjuk ki
 * (cms/src/lib/export.ts), a szerkezete kiszámítható. Ugyanaz a megfontolás,
 * mint a scripts/make-og.mjs-ben.
 */
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

/** Magyar rovatnév -> URL-szelet. Egyeznie kell a src/lib/taxonomy.ts-szel. */
const SLUGS = {
  teszt: 'tesztek',
  hírek: 'hirek',
  vélemény: 'velemeny',
  töltés: 'toltes',
  útmutató: 'utmutato',
};

/**
 * Egy felső szintű frontmatter-mező értéke.
 *
 * Csak a nyitó és záró `---` közötti részt nézzük, és csak a behúzás nélküli
 * sorokat: a szövegtörzsben is előfordulhat "category:" kezdetű sor, a
 * `hero:` blokkban pedig behúzott `src:` — egyik sem az, amit keresünk.
 */
function field(md, name) {
  const lines = md.split(/\r?\n/);
  if (lines[0].trim() !== '---') return null;

  const prefix = name + ':';

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim() === '---') break; // vége a frontmatternek
    if (line[0] === ' ' || line[0] === '\t') continue; // beágyazott mező
    if (!line.startsWith(prefix)) continue;

    const value = line.slice(prefix.length).trim();
    const quoted = value.length > 1 && value[0] === '"' && value.endsWith('"');
    return quoted ? value.slice(1, -1) : value;
  }

  return null;
}

function collect(dir, forcedCategory) {
  let files;
  try {
    files = readdirSync(dir).filter((f) => f.endsWith('.md'));
  } catch {
    return [];
  }

  return files.flatMap((file) => {
    const md = readFileSync(path.join(dir, file), 'utf8');

    // A vázlatok nem kerülnek ki, tehát a sitemapben sincs keresnivalójuk.
    if (field(md, 'draft') === 'true') return [];

    const slug = SLUGS[forcedCategory ?? field(md, 'category')];
    if (!slug) return [];

    const date = field(md, 'updatedAt') ?? field(md, 'publishedAt');
    if (!date) return [];

    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return [];

    return [[`/${slug}/${file.replace(/\.md$/, '')}/`, parsed]];
  });
}

/**
 * URL-útvonal -> utolsó módosítás. A rovatoldalak és a főoldal a rajtuk lévő
 * legfrissebb cikk dátumát kapják: ezek listák, akkor változnak, amikor a
 * lista változik.
 */
export function lastmodMap(root = process.cwd()) {
  const entries = [
    ...collect(path.join(root, 'src/content/articles')),
    ...collect(path.join(root, 'src/content/tests'), 'teszt'),
  ];

  const newest = (list) =>
    list.reduce((max, [, d]) => (!max || d > max ? d : max), null);

  const map = new Map(entries);

  for (const slug of Object.values(SLUGS)) {
    const d = newest(entries.filter(([url]) => url.startsWith(`/${slug}/`)));
    if (d) map.set(`/${slug}/`, d);
  }

  const all = newest(entries);
  if (all) map.set('/', all);

  return map;
}
