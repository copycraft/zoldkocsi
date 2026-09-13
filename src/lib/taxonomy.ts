/** Hungarian category names <-> ASCII URL slugs. Accented URLs are a sharing hazard. */
export const CATEGORIES = {
  teszt: { slug: 'tesztek', label: 'Teszt', plural: 'Tesztek' },
  'hírek': { slug: 'hirek', label: 'Hírek', plural: 'Hírek' },
  'vélemény': { slug: 'velemeny', label: 'Vélemény', plural: 'Vélemény' },
  'töltés': { slug: 'toltes', label: 'Töltés', plural: 'Töltés' },
  'útmutató': { slug: 'utmutato', label: 'Útmutató', plural: 'Útmutatók' },
} as const;

export type CategoryKey = keyof typeof CATEGORIES;
export type ArticleCategoryKey = Exclude<CategoryKey, 'teszt'>;

export const categorySlug = (c: CategoryKey) => CATEGORIES[c].slug;

export const slugToCategory = (slug: string) =>
  (Object.keys(CATEGORIES) as CategoryKey[]).find((k) => CATEGORIES[k].slug === slug);

/** Canonical URL for any entry. */
export const entryUrl = (category: CategoryKey, id: string) =>
  `/${categorySlug(category)}/${id}/`;
