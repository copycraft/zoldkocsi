/**
 * A szövegbe tett képeket <figure>-be csomagolja, és a Markdown cím-részéből
 * képaláírást csinál:
 *
 *   ![alt szöveg](kep.jpg "Ez lesz a képaláírás")
 *
 * Enélkül a Markdown csak egy csupasz <img>-et ad, a képaláírást pedig kézzel
 * kellene HTML-lel odaírni minden cikkben — egy szerkesztőtől ezt nem várjuk el.
 *
 * Szándékosan nincs hozzá külön csomag: egy rövid fabejárás elég, és így nem
 * viszünk be függőséget azért, hogy egy elemet átnevezzünk.
 */

/** Blokkelemek, amikben egy magában álló kép képnek szánt képet jelent. */
const BLOCKS = new Set(['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6']);

export default function rehypeFigure() {
  return (tree) => walk(tree);
}

function walk(node) {
  if (!node || !Array.isArray(node.children)) return;

  for (let i = 0; i < node.children.length; i++) {
    const child = node.children[i];
    const img = loneImageOf(child);

    if (img) {
      node.children[i] = toFigure(img);
      continue;
    }

    walk(child);
  }
}

/** A Markdown kepszintaxisaval videot is be lehet szurni; ezekbol lejatszo lesz. */
const VIDEO = /\.(mp4|webm|mov|m4v)$/i;

const MIME = { mp4: 'video/mp4', m4v: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime' };

/**
 * Videobol lejatszo.
 *
 * A Markdownban nincs video-szintaxis, ezert a kepeset hasznaljuk:
 * ![Mi latszik](film.mp4 "Felirat"). A szerkesztonek igy nem kell uj jelolest
 * megtanulnia, es ugyanugy be lehet huzni a szerkesztobe, mint egy kepet.
 *
 * preload="metadata": a lejatszo ne toltse le az egesz filmet elore, de az
 * elso kockat mutassa meg — kulonben fekete teglalap allna a cikkben.
 */
function toVideo(img) {
  const src = img.properties?.src ?? '';
  const kiterjesztes = src.split('.').pop()?.toLowerCase() ?? '';

  return {
    type: 'element',
    tagName: 'video',
    properties: {
      controls: true,
      preload: 'metadata',
      // iPhone-on enelkul a video teljes kepernyore ugrik inditaskor.
      playsinline: true,
      // A kep alt szovege a lejatszo cimkeje lesz.
      'aria-label': img.properties?.alt || undefined,
    },
    children: [
      {
        type: 'element',
        tagName: 'source',
        properties: { src, type: MIME[kiterjesztes] ?? undefined },
        children: [],
      },
      {
        type: 'text',
        value: 'A böngésződ nem tudja lejátszani ezt a videót.',
      },
    ],
  };
}

function toFigure(img) {
  const caption = img.properties?.title;

  // A title attributum a kepaláírásba kerül, nem marad tooltipnek:
  // ugyanaz a szöveg kétszer csak zavaró.
  if (caption) delete img.properties.title;

  const video = VIDEO.test(img.properties?.src ?? '');

  // A kep sajat burkot kap: erre ul ra a nagyito jelzes, hogy a figcaption
  // magassaga ne tolja el. Videonal nincs ilyen: a lejatszot nem nagyitjuk
  // ki lightboxban, mert ott sajat vezerloi vannak.
  const frame = video
    ? toVideo(img)
    : {
        type: 'element',
        tagName: 'span',
        properties: { className: ['zoomable'] },
        children: [img],
      };

  return {
    type: 'element',
    tagName: 'figure',
    properties: {},
    children: caption
      ? [
          frame,
          {
            type: 'element',
            tagName: 'figcaption',
            properties: {},
            children: [{ type: 'text', value: caption }],
          },
        ]
      : [frame],
  };
}

/**
 * Visszaadja a kepet, ha a blokkban a kepen kivul nincs mas tartalom.
 *
 * Nem csak bekezdesre nezunk: ha a szerkeszto egy kep ala "---"-t ir, a
 * Markdown a kepet CIMSORRA alakitja (setext heading). Ez konnyen megtortenik,
 * es a kep ilyenkor sem maradhat keret es kepalairas nelkul.
 */
function loneImageOf(node) {
  if (node?.type !== 'element' || !BLOCKS.has(node.tagName)) return null;

  const meaningful = (node.children ?? []).filter(
    (c) => !(c.type === 'text' && c.value.trim() === ''),
  );

  if (meaningful.length !== 1) return null;
  return meaningful[0].tagName === 'img' ? meaningful[0] : null;
}
