/**
 * Hungarian-aware slugify. Accented characters must become their ASCII base,
 * never be stripped: "Töltés" -> "toltes", not "tlts".
 */
const MAP: Record<string, string> = {
  á: 'a', é: 'e', í: 'i', ó: 'o', ö: 'o', ő: 'o', ú: 'u', ü: 'u', ű: 'u',
  Á: 'a', É: 'e', Í: 'i', Ó: 'o', Ö: 'o', Ő: 'o', Ú: 'u', Ü: 'u', Ű: 'u',
  š: 's', Š: 's', č: 'c', Č: 'c', ž: 'z', Ž: 'z', ř: 'r', ě: 'e', ď: 'd',
};

export function slugify(input: string): string {
  return input
    .split('')
    .map((c) => MAP[c] ?? c)
    .join('')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

/** ~200 words per minute is a realistic Hungarian reading pace for technical prose. */
export function readingMinutes(markdown: string): number {
  const words = markdown
    .replace(/```[\s\S]*?```/g, '')
    .replace(/[#>*_`|-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

/**
 * A feltöltött fájlnév tisztítása: ékezet, szóköz és zárójel nélkül.
 *
 *   "Kepernyokep 2026-09-14 163433.png" -> "kepernyokep-2026-09-14-163433.png"
 *
 * A szóközös fájlnévre a Markdownban szögletes zárójel kellene
 * ![alt](<fajl nev.png>), az ékezetes pedig URL-kódolva jelenik meg a
 * linkekben. Egyik sem olyasmi, amivel egy szerkesztőnek foglalkoznia kell.
 *
 * EGY helyen él, mert két oldalról is kell: a feltöltés ezen a néven menti a
 * fájlt, a behozatal pedig ezen a néven keresi meg. Amikor a kettő eltért, a
 * keresés sosem talált, és minden importálás új másolatot készített
 * (-1, -2, …) — a cikkek pedig a másolatokra mutattak tovább.
 */
export function cleanFilename(name: string): string {
  const dot = name.lastIndexOf('.');
  const base = dot > 0 ? name.slice(0, dot) : name;
  const ext = dot > 0 ? name.slice(dot).toLowerCase() : '';
  return (slugify(base) || 'fajl') + ext;
}
