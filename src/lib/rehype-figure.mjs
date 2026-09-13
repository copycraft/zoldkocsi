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
export default function rehypeFigure() {
  return (tree) => walk(tree);
}

function walk(node) {
  if (!node || !Array.isArray(node.children)) return;

  for (let i = 0; i < node.children.length; i++) {
    const child = node.children[i];

    if (isLoneImageParagraph(child)) {
      const img = child.children.find((c) => c.tagName === 'img');
      const caption = img.properties?.title;

      // A title attributum a kepaláírásba kerül, nem marad tooltipnek:
      // ugyanaz a szöveg kétszer csak zavaró.
      if (caption) delete img.properties.title;

      node.children[i] = {
        type: 'element',
        tagName: 'figure',
        properties: {},
        children: caption
          ? [
              img,
              {
                type: 'element',
                tagName: 'figcaption',
                properties: {},
                children: [{ type: 'text', value: caption }],
              },
            ]
          : [img],
      };
      continue;
    }

    walk(child);
  }
}

/** Csak akkor csomagolunk, ha a bekezdésben a képen kívül nincs más tartalom. */
function isLoneImageParagraph(node) {
  if (node?.type !== 'element' || node.tagName !== 'p') return false;

  const meaningful = node.children.filter(
    (c) => !(c.type === 'text' && c.value.trim() === ''),
  );

  return meaningful.length === 1 && meaningful[0].tagName === 'img';
}
