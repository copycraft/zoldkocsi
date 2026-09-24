import type { Field } from 'payload';

/** Fields shared by tests and articles — same shape as src/content.config.ts. */
export const editorialFields: Field[] = [
  {
    name: 'title',
    type: 'text',
    required: true,
    label: 'Cím',
    admin: { description: 'A H1 a cikk tetején. Kerüld a klikkvadász megfogalmazást.' },
  },
  {
    name: 'slug',
    type: 'text',
    unique: true,
    index: true,
    label: 'URL-slug',
    admin: {
      position: 'sidebar',
      description: 'A címből automatikusan készül. Megjelenés után ne változtasd!',
    },
  },
  {
    name: 'lead',
    type: 'textarea',
    required: true,
    maxLength: 320,
    label: 'Felvezető',
    admin: {
      description:
        'Két-három mondat. Ez jelenik meg a kártyákon, a Google-ben és a megosztásoknál.',
    },
  },
  {
    name: 'body',
    // A típus marad `code`, mert az adatbázisban ugyanaz a szöveges oszlop —
    // a megjelenítést viszont lecseréljük, lásd alább.
    type: 'code',
    required: true,
    label: 'Szöveg (Markdown)',
    admin: {
      language: 'markdown',
      description:
        '## alcím · **vastag** · [link](https://) · > idézet · táblázatok. A képaláírást a fájlnév után idézőjelben add meg. A stílust a téma adja, itt csak a tartalom van.',
      components: {
        // A gyári Monaco-szerkesztő helyett sima szövegmező, amibe képet lehet
        // húzni vagy beilleszteni. Monacóba nem lehet fájlt ejteni, és
        // cikkíráshoz a kódszínezés amúgy sem segít.
        Field: '@/components/MarkdownEditor#MarkdownEditor',
      },
    },
  },
  {
    name: 'hero',
    type: 'upload',
    relationTo: 'media',
    required: true,
    label: 'Borítókép',
    admin: {
      position: 'sidebar',
      description: 'Fekvő, legalább 2000 px széles. Az alt szöveg a képnél állítható.',
    },
  },
  {
    name: 'author',
    type: 'text',
    required: true,
    label: 'Szerző',
    admin: { position: 'sidebar' },
  },
  {
    name: 'publishedAt',
    type: 'date',
    required: true,
    label: 'Megjelenés',
    defaultValue: () => new Date().toISOString(),
    admin: {
      position: 'sidebar',
      date: { pickerAppearance: 'dayAndTime' },
      description: 'Jövőbeli dátum: a cikk csak akkor jelenik meg a következő buildnél.',
    },
  },
  {
    name: 'readingMinutes',
    type: 'number',
    label: 'Olvasási idő (perc)',
    admin: {
      position: 'sidebar',
      readOnly: true,
      description: 'A szöveg hosszából számolva.',
    },
  },
  {
    name: 'featured',
    type: 'checkbox',
    label: 'Kiemelt a főoldalon',
    admin: {
      position: 'sidebar',
      description:
        'A főoldal tetején lévő „Kiemelt” szekcióba kerül. Öt hely van: a legrégebben kiemelt esik ki elsőként. A rovatsávokban ettől függetlenül mindig a legfrissebb cikk viszi a nagy helyet.',
    },
  },
  {
    name: 'tags',
    type: 'array',
    label: 'Címkék',
    labels: { singular: 'Címke', plural: 'Címkék' },
    admin: { position: 'sidebar' },
    fields: [{ name: 'tag', type: 'text', required: true }],
  },
];
