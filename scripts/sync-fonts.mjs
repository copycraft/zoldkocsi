/**
 * Copies exactly the font subsets we serve out of node_modules into public/fonts.
 *
 * Why not just `@import '@fontsource-variable/...'`? Those entry points pull in
 * every subset (cyrillic, greek, vietnamese...). We only ever render Hungarian,
 * so we ship two subsets per family — latin and latin-ext (ő ű á é í ó ú ü ö
 * live in latin-ext) — and declare them by hand with explicit unicode-range
 * and fallback metrics. Run `npm run fonts` after upgrading the packages.
 */
import { copyFile, mkdir } from 'node:fs/promises';

const OUT = new URL('../public/fonts/', import.meta.url);

const files = [
  ['@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2', 'space-grotesk-latin.woff2'],
  ['@fontsource-variable/space-grotesk/files/space-grotesk-latin-ext-wght-normal.woff2', 'space-grotesk-latin-ext.woff2'],
  ['@fontsource-variable/inter/files/inter-latin-wght-normal.woff2', 'inter-latin.woff2'],
  ['@fontsource-variable/inter/files/inter-latin-ext-wght-normal.woff2', 'inter-latin-ext.woff2'],
];

await mkdir(OUT, { recursive: true });
for (const [from, to] of files) {
  await copyFile(new URL(`../node_modules/${from}`, import.meta.url), new URL(to, OUT));
  console.log(`fonts: ${to}`);
}
