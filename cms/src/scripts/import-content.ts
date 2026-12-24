/**
 * Markdown -> Payload import. The counterpart to export-content.
 *
 *   npm run import              (from cms/)
 *   npm run import -- --force   (overwrite docs that already exist)
 *
 * Until now the pipeline only ran one way: Payload wrote Markdown into the
 * Astro project. Anything authored as a file — a seeded article, a hand-written
 * draft, a restored backup — was invisible in the admin. This closes the loop,
 * so the database becomes the single source of truth for everything.
 *
 * Hero images are uploaded into the media collection, which copies them into
 * src/assets/uploads. After importing, run `npm run export` to normalise the
 * Markdown files to exactly what Payload would emit.
 */

process.loadEnvFile('.env');

const path = await import('node:path');
const { readdir, readFile, copyFile, mkdtemp, rm } = await import('node:fs/promises');
const { tmpdir } = await import('node:os');
const { load } = await import('js-yaml');
const { getPayload } = await import('payload');
const { default: config } = await import('../payload.config.js');

const force = process.argv.includes('--force');

const { ASTRO_ROOT } = await import('../lib/utak.js');
const CONTENT = {
  tests: path.join(ASTRO_ROOT, 'src/content/tests'),
  articles: path.join(ASTRO_ROOT, 'src/content/articles'),
} as const;

type Kind = keyof typeof CONTENT;

function parseFrontmatter(raw: string): { data: any; body: string } {
  if (!raw.startsWith('---')) throw new Error('nincs frontmatter');
  const end = raw.indexOf('\n---', 3);
  if (end === -1) throw new Error('lezáratlan frontmatter');
  const yamlText = raw.slice(4, end);
  const body = raw.slice(end + 4).replace(/^\s*\n/, '');
  return { data: load(yamlText) as any, body };
}

/** "../../assets/uploads/foo.jpg" or "../../assets/foo.jpg" -> absolute path */
const resolveHero = (src: string, dir: string) => path.resolve(dir, src);

const payload = await getPayload({ config });

/** Reuse a media doc when the same file was already uploaded. */
const mediaCache = new Map<string, number | string>();

/**
 * Media-rekord a már lemezen lévő fájlhoz, MÁSOLAT KÉSZÍTÉSE NÉLKÜL.
 *
 * A csapda: a behozatal ugyanabból a mappából olvas, ahová a Payload ír.
 * Ha egyszerűen átadnánk neki az útvonalat, a fájlt önmagára másolná — a
 * Payload pedig, hogy ne írja felül, „-1"-et tenne a név végére. Minden
 * futásnál újabb másolat keletkezne, a cikkek viszont az eredetire mutatnak
 * tovább: kettévált tartalom, duplázódó lemezhasználat.
 *
 * Ezért a fájlt előbb félretesszük a mappán kívülre, és onnan adjuk át. A
 * Payload így pontosan ugyanazt a nevet írja vissza, egyetlen példányban.
 */
async function ensureMedia(absPath: string, alt: string, credit?: string) {
  const base = path.basename(absPath);
  if (mediaCache.has(base)) return mediaCache.get(base)!;

  const existing = await payload.find({
    collection: 'media',
    where: { filename: { equals: base } },
    limit: 1,
    overrideAccess: true,
  });

  if (existing.docs.length > 0) {
    const id = existing.docs[0].id;
    mediaCache.set(base, id);
    return id;
  }

  const temp = path.join(await mkdtemp(path.join(tmpdir(), 'zk-import-')), base);
  await copyFile(absPath, temp);

  let created;
  try {
    await rm(absPath, { force: true });
    created = await payload.create({
      collection: 'media',
      data: { alt, credit },
      filePath: temp,
      overrideAccess: true,
      // A fájlnevet NE tisztítsa meg: a cikkek pontosan erre hivatkoznak.
      context: { importBol: true },
    });
  } catch (hiba) {
    // Ha bármi elhasalt, a félretett példányt visszatesszük — a behozatal
    // nem veszíthet el képet.
    await copyFile(temp, absPath).catch(() => {});
    throw hiba;
  }

  // Az EREDETI bájtokat tesszük vissza a Payload által írt fájl helyére.
  //
  // A Payload a feltöltést a sharpon vezeti át, és a webp-et újra is kódolja:
  // méréssel 167 656 bájtból 164 452 lett, vagyis veszteséges újratömörítés
  // történt egy olyan képen, amihez senki nem akart hozzányúlni. A behozatal
  // dolga a nyilvántartás felépítése, nem a képek átdolgozása.
  //
  // A kicsinyített változat (-640x400) marad, amit a Payload gyártott: az
  // csak az admin listájának kell.
  await copyFile(temp, absPath);
  await rm(path.dirname(temp), { recursive: true, force: true }).catch(() => {});

  mediaCache.set(base, created.id);
  return created.id;
}

async function findBySlug(collection: Kind, slug: string) {
  const res = await payload.find({
    collection,
    where: { slug: { equals: slug } },
    limit: 1,
    draft: true,
    overrideAccess: true,
  });
  return res.docs[0];
}

let created = 0;
let skipped = 0;
let failed = 0;

for (const kind of ['tests', 'articles'] as Kind[]) {
  let files: string[] = [];
  try {
    files = (await readdir(CONTENT[kind])).filter((f) => f.endsWith('.md'));
  } catch {
    continue;
  }

  for (const file of files) {
    const slug = file.replace(/\.md$/, '');
    const full = path.join(CONTENT[kind], file);

    try {
      const { data, body } = parseFrontmatter(await readFile(full, 'utf8'));

      const existing = await findBySlug(kind, slug);
      if (existing && !force) {
        console.log('KIHAGYVA  ' + kind + '/' + slug + ' (már létezik)');
        skipped++;
        continue;
      }

      const heroAbs = resolveHero(data.hero.src, CONTENT[kind]);
      const heroId = await ensureMedia(heroAbs, data.hero.alt, data.hero.credit);

      const common: Record<string, unknown> = {
        title: data.title,
        slug,
        lead: data.lead,
        body,
        hero: heroId,
        author: data.author,
        publishedAt: new Date(data.publishedAt).toISOString(),
        featured: Boolean(data.featured),
        tags: (data.tags ?? []).map((t: string) => ({ tag: t })),
        _status: 'published',
      };

      const doc =
        kind === 'tests'
          ? {
              ...common,
              vehicle: data.vehicle,
              measurements: {
                consumption: data.measurements.consumption,
                range: data.measurements.range,
                charging: data.measurements.charging,
                conditions: data.measurements.conditions
                  ? {
                      ...data.measurements.conditions,
                      testedOn: data.measurements.conditions.testedOn
                        ? new Date(data.measurements.conditions.testedOn).toISOString()
                        : undefined,
                    }
                  : undefined,
              },
              verdict: {
                score: data.verdict?.score,
                pros: (data.verdict?.pros ?? []).map((v: string) => ({ value: v })),
                cons: (data.verdict?.cons ?? []).map((v: string) => ({ value: v })),
              },
            }
          : { ...common, category: data.category };

      if (existing) {
        await payload.update({
          collection: kind,
          id: existing.id,
          data: doc as any,
          overrideAccess: true,
          context: { importBol: true },
        });
        console.log('FRISSÍTVE ' + kind + '/' + slug);
      } else {
        await payload.create({
          collection: kind,
          data: doc as any,
          overrideAccess: true,
          context: { importBol: true },
        });
        console.log('LÉTREHOZVA ' + kind + '/' + slug);
      }
      created++;
    } catch (err) {
      console.error('HIBA      ' + kind + '/' + slug + ': ' + (err as Error).message);
      if (process.env.DEBUG_IMPORT) console.error((err as Error).stack);
      failed++;
    }
  }
}

console.log(
  '\n' + created + ' importálva, ' + skipped + ' kihagyva, ' + failed + ' hiba.',
);
process.exit(failed > 0 ? 1 : 0);

// Ez a fájl csak dinamikus importokat használ (a .env-nek a payload.config
// kiértékelése ELŐTT kell betöltődnie), így nem maradt benne statikus import.
// Enélkül a TypeScript globális scriptnek venné, és a két script top-level
// konstansai ütköznének egymással.
export {};
