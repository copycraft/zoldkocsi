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

function toFigure(img) {
  const caption = img.properties?.title;

  // A title attributum a kepaláírásba kerül, nem marad tooltipnek:
  // ugyanaz a szöveg kétszer csak zavaró.
  if (caption) delete img.properties.title;

  // A kep sajat burkot kap: erre ul ra a nagyito jelzes, hogy a figcaption
  // magassaga ne tolja el.
  const frame = {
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
