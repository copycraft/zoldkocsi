/**
 * A cikk szövegébe írt `# Cím` <h2>-vé válik.
 *
 * A H1-et a cikk CÍME viseli (Article.astro), az egy oldalon egyszer szerepel.
 * Ha a szerző a szövegbe is `#`-et ír — márpedig ír, mert a Markdownban az a
 * "címsor" —, akkor két H1 lesz az oldalon, és a Google nem tudja eldönteni,
 * melyik a cikk témája.
 *
 * A megoldás nem az, hogy megtanítjuk a szerzőt `##`-ot írni: az eszköz
 * dolga alkalmazkodni. A többi szintet nem bántjuk, hogy a meglévő cikkek
 * tagolása ne csússzon el.
 */
export default function rehypeDemoteH1() {
  return (tree) => walk(tree);
}

function walk(node) {
  if (!node || !Array.isArray(node.children)) return;

  for (const child of node.children) {
    if (child.type === 'element' && child.tagName === 'h1') child.tagName = 'h2';
    walk(child);
  }
}
