/**
 * Kepernyokepek a telepitesi ablakhoz.
 *
 *   npm run preview          (masik ablakban)
 *   node scripts/make-screenshots.mjs
 *
 * Ha a manifest `screenshots` mezoje ki van toltve, a Chrome a reszletes
 * telepitesi ablakot mutatja — nevvel, leirassal es kepekkel — a szukszavu
 * "Hozzaadas a kezdokepernyohoz" helyett.
 *
 * Miert ilyen bonyolult a telefonos kep?
 *
 * Az Edge/Chrome headless modja NEM megy 518 CSS pixel szelesseg ala: barmit
 * kerunk a --window-size-ban, a viewport annyi marad. Egy 390 pixeles
 * keperonyokep igy nem keskeny elrendezes lenne, hanem egy szelesebb oldal
 * levagott bal szele — a szoveg a kep szelen elfogyna.
 *
 * A megoldas egy burkolo lap: az oldal egy pontosan 390 pixeles iframe-ben
 * tolt be. Az iframe sajat viewportot kap, tehat valodi telefonos elrendezes
 * keletkezik; a nagy ablakbol utana kivagjuk az iframe teruletet.
 */
import sharp from 'sharp';
import { writeFile, unlink, mkdir } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import path from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);

const BASE = process.env.PREVIEW_URL ?? 'http://localhost:4173';
const DIST = 'dist';
const OUT = 'public/screenshots';

const BROWSERS = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
];

const DSF = 2; // 2x-ben rendereljuk, majd lekicsinyitjuk: igy nem pixeles

/** A keresett lapok: nev, utvonal, CSS-pixelben ertett meret, iframe kell-e. */
const SHOTS = [
  { file: 'asztali.png', url: '/', width: 1280, height: 800, frame: false },
  {
    file: 'mobil.png',
    url: '/velemeny/a-legcukibb-elektromos-auto/',
    width: 390,
    height: 844,
    frame: true,
  },
];

async function browser() {
  const { access } = await import('node:fs/promises');
  for (const b of BROWSERS) {
    try {
      await access(b);
      return b;
    } catch {}
  }
  throw new Error('Nem talalok Edge-et vagy Chrome-ot a szokasos helyeken.');
}

/** Burkolo lap: az oldal pontosan ekkora iframe-ben, a bal felso sarokban. */
const wrapper = (url, w, h) =>
  `<!doctype html><meta charset="utf-8"><style>
     html,body{margin:0;padding:0;background:#fff;overflow:hidden}
     iframe{display:block;border:0;width:${w}px;height:${h}px}
   </style><iframe src="${url}" title="elonezet"></iframe>`;

async function shoot(exe, { file, url, width, height, frame }) {
  const target = path.join(OUT, file);
  const temp = path.resolve(DIST, '_screenshot-wrapper.html');
  const raw = path.resolve(OUT, '_nyers-' + file);

  // Az ablak nagyobb a kivagando teruletnel: a headless amugy sem menne
  // 518 ala, es igy a gorgetosav sem log bele.
  const winW = frame ? Math.max(width + 60, 620) : width;
  const winH = frame ? height + 120 : height;

  let open = BASE + url;
  if (frame) {
    await writeFile(temp, wrapper(BASE + url, width, height), 'utf8');
    open = BASE + '/_screenshot-wrapper.html';
  }

  await run(exe, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    `--force-device-scale-factor=${DSF}`,
    `--window-size=${winW},${winH}`,
    '--virtual-time-budget=8000',
    `--screenshot=${raw}`,
    open,
  ]);

  const kep = sharp(raw);
  if (frame) {
    // Az iframe a bal felso sarokban kezdodik; eszkozpixelben vagunk.
    kep.extract({ left: 0, top: 0, width: width * DSF, height: height * DSF });
  }

  await kep.resize(width, height, { kernel: 'lanczos3' }).png({ compressionLevel: 9 }).toFile(target);

  await unlink(raw).catch(() => {});
  if (frame) await unlink(temp).catch(() => {});

  console.log(`${target}  ${width}x${height}`);
}

const exe = await browser();
await mkdir(OUT, { recursive: true });

for (const shot of SHOTS) await shoot(exe, shot);

console.log('\nA manifest `screenshots` mezojenek egyeznie kell ezekkel a meretekkel.');
