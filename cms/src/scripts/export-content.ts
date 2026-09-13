/**
 * Full re-export: dumps every published document to Markdown in the Astro project.
 *
 *   npm run export        (from cms/)
 *
 * Publishing already exports the single document it touched. Use this after a
 * schema change, a restore from backup, or to rebuild src/content from scratch.
 */

// Next loads .env for the app; a standalone script has to ask for it — and it
// must happen BEFORE payload.config is evaluated, so the imports are dynamic
// (static `import` statements hoist above this line).
process.loadEnvFile('.env');

const { getPayload } = await import('payload');
const { default: config } = await import('../payload.config.js');
const { writeEntry } = await import('../lib/export.js');

const payload = await getPayload({ config });

let written = 0;
let failed = 0;

for (const [collection, kind] of [
  ['tests', 'test'],
  ['articles', 'article'],
] as const) {
  const { docs } = await payload.find({
    collection,
    where: { _status: { equals: 'published' } },
    depth: 1,
    limit: 1000,
    overrideAccess: true,
  });

  for (const doc of docs) {
    try {
      const file = await writeEntry(kind, doc);
      console.log('OK  ' + file);
      written++;
    } catch (err) {
      console.error('HIBA  ' + (doc as any).slug + ': ' + (err as Error).message);
      failed++;
    }
  }
}

console.log('\n' + written + ' fájl kiírva, ' + failed + ' hiba.');
process.exit(failed > 0 ? 1 : 0);

// Ez a fájl csak dinamikus importokat használ (a .env-nek a payload.config
// kiértékelése ELŐTT kell betöltődnie), így nem maradt benne statikus import.
// Enélkül a TypeScript globális scriptnek venné, és a két script top-level
// konstansai ütköznének egymással.
export {};
