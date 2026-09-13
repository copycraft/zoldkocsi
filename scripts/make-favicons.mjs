/**
 * A favicon-keszlet eloallitasa a bongeszoben renderelt forraskepbol.
 *
 *   node scripts/make-favicons.mjs
 *
 * A forras (scripts/icon-source.png) a VALODI Space Grotesk 700-bol keszul,
 * nem hasonlo betuvel rajzolva. Azert bongeszoben rendereljuk, mert a sharp
 * SVG-motorja nem tud woff2 fajlbol betut betolteni.
 *
 * Ujragyartas, ha a logo valtozik:
 *   1. cp scripts/favicon-render.html public/
 *   2. npm run dev
 *   3. nyisd meg: http://localhost:4321/favicon-render.html
 *   4. a konzolban:  await renderIcon()   -> masold ki a data URL-t
 *      vagy inditsd a scripts/icon-receiver.mjs fogadot es POST-old oda
 *   5. rm public/favicon-render.html
 *   6. node scripts/make-favicons.mjs
 */
import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';

const SRC = 'scripts/icon-source.png';
const OUT = 'public';

/** Egy meret PNG-bufferbe. */
const png = (size) =>
  sharp(SRC).resize(size, size, { kernel: 'lanczos3' }).png({ compressionLevel: 9 }).toBuffer();

/**
 * ICO-kontener PNG-kbol. A sharp nem tud ICO-t irni, a formatum viszont
 * egyszeru: fejlec + bejegyzesek + a nyers PNG-k egymas utan.
 * A 16/32/48 haromszog azert kell, mert a Windows es a regi bongeszok
 * kulonbozo mereteket kernek, es a rossz meretu ikon elmosodik.
 */
function buildIco(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // foglalt
  header.writeUInt16LE(1, 2); // tipus: ikon
  header.writeUInt16LE(images.length, 4);

  const entries = [];
  let offset = 6 + images.length * 16;

  for (const { size, data } of images) {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0); // 0 jelentese: 256
    e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt8(0, 2); // paletta merete: nincs
    e.writeUInt8(0, 3); // foglalt
    e.writeUInt16LE(1, 4); // szinsikok
    e.writeUInt16LE(32, 6); // bit/pixel
    e.writeUInt32LE(data.length, 8);
    e.writeUInt32LE(offset, 12);
    entries.push(e);
    offset += data.length;
  }

  return Buffer.concat([header, ...entries, ...images.map((i) => i.data)]);
}

const meta = await sharp(SRC).metadata();
console.log('forras: ' + meta.width + 'x' + meta.height);

// Bongeszofül es konyvjelzok
const ico = await Promise.all(
  [16, 32, 48].map(async (size) => ({ size, data: await png(size) })),
);
await writeFile(OUT + '/favicon.ico', buildIco(ico));
console.log('favicon.ico        16 + 32 + 48');

// iOS kezdokepernyo. Nincs atlatszosag, ezert nem kell hatteret pototlni.
await writeFile(OUT + '/apple-touch-icon.png', await png(180));
console.log('apple-touch-icon.png   180');

// Android / PWA / megosztasok
for (const size of [192, 512]) {
  await writeFile(OUT + '/icon-' + size + '.png', await png(size));
  console.log('icon-' + size + '.png' + '          ' + size);
}

console.log('\nkesz.');
