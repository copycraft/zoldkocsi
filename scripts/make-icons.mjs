/**
 * Maskable ikonok eloallitasa a meglevo ikonforrasbol.
 *
 *   node scripts/make-maskable.mjs
 *
 * Az Android nem negyzetkent rajzolja ki az alkalmazas ikonjat: a gyarto
 * dontheti el, hogy kor, lekerekitett negyzet vagy csepp alaku maszkot tesz ra.
 * A szabvany szerint csak a KOZEPSO 80% garantaltan lathato — ami azon kivul
 * esik, azt levaghatja.
 *
 * A sima ikonunkon a "ZK" majdnem a szelekig er, tehat maszkolva a Z eleje es
 * a K szara leesne rola. Ezert keszul egy kulon valtozat, ahol ugyanaz a
 * grafika kisebb, es korulotte tintaszinu keret van.
 *
 * A meretezes nem szemre megy: a betuk befoglalo teglalapjanak ATLOJA kell,
 * hogy beleferjen a biztonsagos korbe.
 */
import sharp from 'sharp';
import path from 'node:path';

const SRC = 'scripts/icon-source.png';
const OUT = 'public';
const INK = { r: 0x0b, g: 0x11, b: 0x15, alpha: 1 };

/**
 * Mekkora legyen a grafika a teljes ikonhoz kepest.
 *
 * A biztonsagos kor sugara a szelesseg 40%-a, 512 pixelen tehat 204,8.
 * Az ikonforrason a betuk 415x266 pixelt foglalnak, es nincsenek pontosan
 * kozepen — a legtavolabbi saruk igy 257 pixelre esik a kozepponttol.
 *
 * 0,8-as kicsinyitessel ez 205,5 lenne: EGY HAJSZALLAL tobb a megengedettnel.
 * 0,78-cal 200,5, amiben mar van tartalek is.
 *
 * Ellenorizni a scripts/ melletti meressel lehet, nem szemre: a levagas csak
 * bizonyos gyartok maszkjan latszik, a sajat telefonodon konnyen elkerulheted.
 */
const SCALE = 0.78;

async function maskable(size) {
  const inner = Math.round(size * SCALE);

  const art = await sharp(SRC)
    .resize(inner, inner, { kernel: 'lanczos3' })
    .toBuffer();

  const offset = Math.round((size - inner) / 2);

  return sharp({
    create: { width: size, height: size, channels: 4, background: INK },
  })
    .composite([{ input: art, top: offset, left: offset }])
    .png({ compressionLevel: 9 })
    .toBuffer();
}

/**
 * Az ertesitesek jelvenye (badge).
 *
 * Az Android ezt teszi az allapotsorba, es NEM szinesen: a kepbol csak az
 * alakot hasznalja. Ha szines ikont adunk, szurke folt lesz belole. Ezert
 * keszul egy kulon valtozat: feher betuk atlatszo hatteren.
 *
 * A "ZK" a forrason vilagos (feher Z, lime K) a tintaszinu hatteren, tehat a
 * vilagossag maga a maszk: abbol lesz az atlatszatlansag.
 */
async function badge(size) {
  // Ugyanaz a tartalek, mint a maskable ikonnal: az Android a jelvenyt is
  // levaghatja korre, es a "K" szara amugy a szelig erne.
  const belso = Math.round(size * SCALE);
  const eltolas = Math.round((size - belso) / 2);

  const kicsi = await sharp(SRC).resize(belso, belso, { kernel: 'lanczos3' }).toBuffer();

  const { data, info } = await sharp({
    create: { width: size, height: size, channels: 4, background: INK },
  })
    .composite([{ input: kicsi, top: eltolas, left: eltolas }])
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  // Minden pixelbol feher lesz; az atlatszatlansagot a vilagossag adja.
  const ki = Buffer.alloc(size * size * 4);
  for (let i = 0, j = 0; i < data.length; i += info.channels, j += 4) {
    const vilagossag = (data[i] + data[i + 1] + data[i + 2]) / 3;
    ki[j] = 255;
    ki[j + 1] = 255;
    ki[j + 2] = 255;
    // A tintaszinu hatter (~15) atlatszo, a betuk (~200+) teljesen lathatok.
    ki[j + 3] = Math.max(0, Math.min(255, Math.round((vilagossag - 40) * 1.8)));
  }

  return sharp(ki, { raw: { width: size, height: size, channels: 4 } })
    .png({ compressionLevel: 9 })
    .toBuffer();
}

for (const size of [192, 512]) {
  const file = path.join(OUT, `icon-maskable-${size}.png`);
  await sharp(await maskable(size)).toFile(file);
  console.log(file);
}

const badgeFile = path.join(OUT, 'icon-badge.png');
await sharp(await badge(96)).toFile(badgeFile);
console.log(badgeFile);

console.log('\nEllenorzes: https://maskable.app/editor — huzd ra a fajlt.');
