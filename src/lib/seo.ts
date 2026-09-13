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

const publisher = {
  '@type': 'NewsMediaOrganization',
  name: 'Zöldkocsi',
  url: 'https://zoldkocsi.hu',
};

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
