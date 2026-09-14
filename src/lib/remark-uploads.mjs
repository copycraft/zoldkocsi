/**
 * A cikk szövegében elég a kép FÁJLNEVÉT megadni:
 *
 *   ![Alt szöveg](kep.jpg "Képaláírás")
 *
 * ebből lesz:
 *
 *   ![Alt szöveg](../../assets/uploads/kep.jpg "Képaláírás")
 *
 * Enélkül a szerkesztőnek minden képnél be kellene gépelnie a relatív
 * útvonalat, ami hibalehetőség és fölösleges teher. A hosszú alak továbbra
 * is működik: csak azt egészítjük ki, amiben nincs "/" és nincs protokoll.
 *
 * Fontos, hogy ez a remark (Markdown) fázisban fusson, mert az astro:assets
 * ezek után oldja fel a képeket — ha később irnank at, mar keso lenne.
 */
const UPLOADS = '../../assets/uploads/';

/** Csak a csupasz fajlnevet egesziti ki: nem URL-t, nem utvonalat, nem data-t. */
function isBareFilename(url) {
  if (!url) return false;
  if (url.includes('/')) return false;
  if (/^[a-z][a-z0-9+.-]*:/i.test(url)) return false; // http:, data:, mailto:
  return /\.(jpe?g|png|webp|avif|gif|svg)$/i.test(url);
}

export default function remarkUploads() {
  return (tree) => walk(tree);
}

function walk(node) {
  if (!node || typeof node !== 'object') return;

  if (node.type === 'image' && isBareFilename(node.url)) {
    node.url = UPLOADS + node.url;
  }

  if (Array.isArray(node.children)) {
    for (const child of node.children) walk(child);
  }
}
