/**
 * Hungarian category names <-> ASCII URL slugs. Accented URLs are a sharing hazard.
 *
 * A `seoTitle` es a `seoLead` nem ismetli a `plural`-t: a lapon belul eleg
 * annyit irni, hogy "Hírek", a Google talalati listajaban viszont ez a szo
 * onmagaban semmit nem mond arrol, hogy mirol van szo. A cimben ezert ott a
 * tema is — de a lathato H1 marad a rovid valtozat.
 */
export const CATEGORIES = {
  teszt: {
    slug: 'tesztek',
    label: 'Teszt',
    plural: 'Tesztek',
    seoTitle: 'Elektromos autó tesztek valós méréssel',
    seoLead:
      'Minden Zöldkocsi elektromosautó-teszt: valós fogyasztás, hatótáv és töltési idő, saját mérésből — egy összehasonlító táblázatban.',
  },
  hírek: {
    slug: 'hirek',
    label: 'Hírek',
    plural: 'Hírek',
    seoTitle: 'Elektromos autó hírek',
    seoLead:
      'Ami az elektromos autózásban történik: új modellek, árak, töltőhálózat és szabályozás — magyar szemmel, hírverés nélkül.',
  },
  vélemény: {
    slug: 'velemeny',
    label: 'Vélemény',
    plural: 'Vélemény',
    seoTitle: 'Vélemény az elektromos autózásról',
    seoLead:
      'Publicisztika és háttér az elektromos autózásról: mi működik a gyakorlatban, és mi csak a prospektusban.',
  },
  töltés: {
    slug: 'toltes',
    label: 'Töltés',
    plural: 'Töltés',
    seoTitle: 'Elektromos autó töltés: töltők, idők, költségek',
    seoLead:
      'Otthoni és gyorstöltés, töltőhálózat, töltési idő és villanyszámla: amit a töltésről tudni érdemes, mérésekkel alátámasztva.',
  },
  útmutató: {
    slug: 'utmutato',
    label: 'Útmutató',
    plural: 'Útmutatók',
    seoTitle: 'Elektromos autó útmutatók kezdőknek',
    seoLead:
      'Lépésről lépésre: villanyautó-vásárlás, töltő telepítése, téli hatótáv, akkumulátor — kérdésenként egy útmutató.',
  },
} as const;

export type CategoryKey = keyof typeof CATEGORIES;
export type ArticleCategoryKey = Exclude<CategoryKey, 'teszt'>;

export const categorySlug = (c: CategoryKey) => CATEGORIES[c].slug;

export const slugToCategory = (slug: string) =>
  (Object.keys(CATEGORIES) as CategoryKey[]).find((k) => CATEGORIES[k].slug === slug);

/** Canonical URL for any entry. */
export const entryUrl = (category: CategoryKey, id: string) =>
  `/${categorySlug(category)}/${id}/`;
