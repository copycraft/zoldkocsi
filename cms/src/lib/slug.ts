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
