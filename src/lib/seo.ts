/** JSON-LD builders. Structured test data is what earns rich results. */

type TestLike = {
  title: string;
  lead: string;
  publishedAt: Date;
  updatedAt?: Date;
  author: string;
  url: string;
  image: string;
  vehicle: { make: string; model: string; variant?: string; year: number };
  measurements: {
    consumption: { real: number };
    range: { real: number };
    charging: { tenToEighty: number; peakKw: number };
  };
  verdict: { score?: number };
};

export const SITE = {
  url: 'https://zoldkocsi.hu',
  name: 'Zöldkocsi',
  tagline: 'független magyar elektromosautó-magazin',
  description:
    'Független magyar elektromosautó-magazin. Valós fogyasztás, töltési idő és hatótáv — minden autót ugyanazon az útvonalon mérünk meg.',
} as const;

/**
 * A kiado. A `logo` nem dekoracio: a Google a cikk-talalat melle ezt teszi ki,
 * es ha hianyzik, a strukturalt adat "Publisher logo missing" hibaval bukik el
 * a Rich Results Testben.
 */
const publisher = {
  '@type': 'NewsMediaOrganization',
  '@id': SITE.url + '/#kiado',
  name: SITE.name,
  url: SITE.url,
  logo: {
    '@type': 'ImageObject',
    url: SITE.url + '/icon-512.png',
    width: 512,
    height: 512,
  },
};

/**
 * A lap egesze: ki adja ki, es hogyan lehet benne keresni.
 *
 * Csak a foolda kapja meg. A @graph azert kell, hogy a ket entitas (a kiado es
 * a webhely) egy blokkban, egymasra hivatkozva alljon — igy a Google tudja,
 * hogy ugyanannak a lapnak a ket arca, nem ket kulon dolog.
 */
export function siteLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      publisher,
      {
        '@type': 'WebSite',
        '@id': SITE.url + '/#webhely',
        url: SITE.url,
        name: SITE.name,
        description: SITE.description,
        inLanguage: 'hu-HU',
        publisher: { '@id': publisher['@id'] },
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: SITE.url + '/kereses/?q={search_term_string}',
          },
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };
}

/**
 * Morzsamenu a talalati listahoz: a Google a nyers URL helyett ezt jeleniti
 * meg a cim alatt (Zöldkocsi › Vélemény › A cikk).
 */
export function breadcrumbLd(trail: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((step, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: step.name,
      item: new URL(step.path, SITE.url).href,
    })),
  };
}

/** Rovatoldal: lista, nem cikk — a benne szereplo cikkek sorrendjevel egyutt. */
export function collectionLd(c: {
  name: string;
  description: string;
  path: string;
  items: { title: string; url: string }[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: c.name,
    description: c.description,
    url: new URL(c.path, SITE.url).href,
    inLanguage: 'hu-HU',
    isPartOf: { '@id': SITE.url + '/#webhely' },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: c.items.length,
      itemListElement: c.items.map((item, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: item.title,
        url: new URL(item.url, SITE.url).href,
      })),
    },
  };
}

export function newsArticleLd(a: {
  title: string;
  lead: string;
  publishedAt: Date;
  updatedAt?: Date;
  author: string;
  url: string;
  image: string;
  section: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: a.title,
    description: a.lead,
    datePublished: a.publishedAt.toISOString(),
    dateModified: (a.updatedAt ?? a.publishedAt).toISOString(),
    author: { '@type': 'Person', name: a.author },
    publisher,
    image: [a.image],
    mainEntityOfPage: a.url,
    articleSection: a.section,
    inLanguage: 'hu-HU',
  };
}

/**
 * A test is a Review *of a Vehicle*, with our measurements as additionalProperty.
 * This is only expressible because the measurements are structured fields.
 */
export function vehicleReviewLd(t: TestLike) {
  const { vehicle: v, measurements: m } = t;
  return {
    '@context': 'https://schema.org',
    '@type': 'Review',
    name: t.title,
    description: t.lead,
    datePublished: t.publishedAt.toISOString(),
    author: { '@type': 'Person', name: t.author },
    publisher,
    url: t.url,
    image: [t.image],
    inLanguage: 'hu-HU',
    itemReviewed: {
      '@type': 'Car',
      manufacturer: { '@type': 'Organization', name: v.make },
      model: [v.model, v.variant].filter(Boolean).join(' '),
      vehicleModelDate: String(v.year),
      fuelType: 'Electric',
      additionalProperty: [
        {
          '@type': 'PropertyValue',
          name: 'Valós fogyasztás',
          value: m.consumption.real,
          unitText: 'kWh/100km',
        },
        {
          '@type': 'PropertyValue',
          name: 'Valós hatótáv',
          value: m.range.real,
          unitText: 'km',
        },
        {
          '@type': 'PropertyValue',
          name: 'Töltés 10–80%',
          value: m.charging.tenToEighty,
          unitText: 'min',
        },
      ],
    },
    ...(t.verdict.score
      ? {
          reviewRating: {
            '@type': 'Rating',
            ratingValue: t.verdict.score,
            bestRating: 10,
            worstRating: 1,
          },
        }
      : {}),
  };
}
