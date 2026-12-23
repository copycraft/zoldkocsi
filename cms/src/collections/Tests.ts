import type { CollectionConfig } from 'payload';
import { editorialFields } from './fields';
import { fillSlug, fillReadingMinutes } from '../lib/hooks';
import { writeEntry, removeEntry, scheduleDeploy } from '../lib/export';

/**
 * A teszt is a structured entity: the measurements are fields, not prose.
 * That is what makes the comparison table, the JSON-LD and the future
 * EV database possible from one source of truth.
 */
export const Tests: CollectionConfig = {
  slug: 'tests',
  labels: { singular: 'Teszt', plural: 'Tesztek' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'publishedAt', '_status'],
    description: 'Saját mérésen alapuló autótesztek.',
    group: 'Tartalom',
  },
  versions: { drafts: true },
  hooks: {
    beforeValidate: [fillSlug, fillReadingMinutes],
    afterChange: [
      async ({ doc, req, context }) => {
        // Lásd Articles.ts: importáláskor nem írunk vissza.
        if (context?.importBol) return;
        if (doc._status !== 'published') return;
        // `req` must be passed: without it the lookup runs outside the current
        // transaction and cannot see the row that is being created.
        const full = await req.payload.findByID({
          collection: 'tests',
          id: doc.id,
          depth: 1,
          req,
          overrideAccess: true,
        });
        await writeEntry('test', full);
        scheduleDeploy();
      },
    ],
    afterDelete: [
      async ({ doc }) => {
        await removeEntry('test', doc.slug);
        scheduleDeploy();
      },
    ],
  },
  fields: [
    ...editorialFields,
    {
      type: 'collapsible',
      label: 'Az autó',
      admin: { initCollapsed: false },
      fields: [
        {
          name: 'vehicle',
          type: 'group',
          label: false,
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'make', type: 'text', required: true, label: 'Márka', admin: { width: '50%' } },
                { name: 'model', type: 'text', required: true, label: 'Modell', admin: { width: '50%' } },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'variant', type: 'text', label: 'Változat', admin: { width: '50%' } },
                { name: 'year', type: 'number', required: true, label: 'Modellév', admin: { width: '50%' } },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'batteryKwh',
                  type: 'number',
                  required: true,
                  label: 'Akkumulátor (kWh, nettó)',
                  admin: { width: '33%' },
                },
                {
                  name: 'powerKw',
                  type: 'number',
                  required: true,
                  label: 'Teljesítmény (kW)',
                  admin: { width: '33%' },
                },
                {
                  name: 'drivetrain',
                  type: 'select',
                  required: true,
                  label: 'Hajtás',
                  options: ['FWD', 'RWD', 'AWD'],
                  admin: { width: '34%' },
                },
              ],
            },
            { name: 'priceHuf', type: 'number', label: 'Ár (Ft)' },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Valós mérés',
      admin: { initCollapsed: false },
      fields: [
        {
          name: 'measurements',
          type: 'group',
          label: false,
          fields: [
            {
              name: 'consumption',
              type: 'group',
              label: 'Fogyasztás (kWh / 100 km)',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'real', type: 'number', required: true, label: 'Mért', admin: { width: '50%' } },
                    { name: 'wltp', type: 'number', label: 'WLTP (gyári)', admin: { width: '50%' } },
                  ],
                },
              ],
            },
            {
              name: 'range',
              type: 'group',
              label: 'Hatótáv (km)',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'real', type: 'number', required: true, label: 'Mért', admin: { width: '50%' } },
                    { name: 'claimed', type: 'number', label: 'Gyári', admin: { width: '50%' } },
                  ],
                },
              ],
            },
            {
              name: 'charging',
              type: 'group',
              label: 'Töltés',
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'tenToEighty',
                      type: 'number',
                      required: true,
                      label: '10 → 80% (perc)',
                      admin: { width: '33%' },
                    },
                    { name: 'peakKw', type: 'number', required: true, label: 'DC csúcs (kW)', admin: { width: '33%' } },
                    { name: 'acKw', type: 'number', label: 'AC (kW)', admin: { width: '34%' } },
                  ],
                },
              ],
            },
            {
              name: 'conditions',
              type: 'group',
              label: 'Körülmények',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'ambientC', type: 'number', label: 'Külső hő (°C)', admin: { width: '50%' } },
                    { name: 'testedOn', type: 'date', label: 'Mérés napja', admin: { width: '50%' } },
                  ],
                },
                {
                  name: 'route',
                  type: 'text',
                  label: 'Útvonal',
                  defaultValue: 'M5 autópálya + városi vegyes',
                },
              ],
            },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Értékelés',
      fields: [
        {
          name: 'verdict',
          type: 'group',
          label: false,
          fields: [
            { name: 'score', type: 'number', min: 1, max: 10, label: 'Pontszám (1–10)' },
            {
              name: 'pros',
              type: 'array',
              label: 'Mellette',
              labels: { singular: 'Érv', plural: 'Érvek' },
              fields: [{ name: 'value', type: 'text', required: true }],
            },
            {
              name: 'cons',
              type: 'array',
              label: 'Ellene',
              labels: { singular: 'Érv', plural: 'Érvek' },
              fields: [{ name: 'value', type: 'text', required: true }],
            },
          ],
        },
      ],
    },
  ],
};
