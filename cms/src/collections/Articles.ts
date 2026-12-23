import type { CollectionConfig } from 'payload';
import { editorialFields } from './fields';
import { fillSlug, fillReadingMinutes } from '../lib/hooks';
import { writeEntry, removeEntry, scheduleDeploy } from '../lib/export';

export const Articles: CollectionConfig = {
  slug: 'articles',
  labels: { singular: 'Cikk', plural: 'Cikkek' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'publishedAt', '_status'],
    description: 'Hírek, vélemények, töltéssel kapcsolatos írások, útmutatók.',
    group: 'Tartalom',
  },
  versions: { drafts: true },
  hooks: {
    beforeValidate: [fillSlug, fillReadingMinutes],
    afterChange: [
      async ({ doc, req, context }) => {
        // Importáláskor NE írjuk vissza a fájlt, amiből éppen olvasunk.
        // A körbeírás nem veszteségmentes: a Payload a feltöltéseket tisztított
        // néven másolja le, és a frontmatterbe új updatedAt kerülne — vagyis
        // minden import átnevezné a képeket és meghamisítaná a dátumokat.
        if (context?.importBol) return;
        if (doc._status !== 'published') return;
        // `req` must be passed: without it the lookup runs outside the current
        // transaction and cannot see the row that is being created.
        const full = await req.payload.findByID({
          collection: 'articles',
          id: doc.id,
          depth: 1,
          req,
          overrideAccess: true,
        });
        await writeEntry('article', full);
        scheduleDeploy();
      },
    ],
    afterDelete: [
      async ({ doc }) => {
        await removeEntry('article', doc.slug);
        scheduleDeploy();
      },
    ],
  },
  fields: [
    {
      name: 'category',
      type: 'select',
      required: true,
      label: 'Rovat',
      defaultValue: 'hírek',
      admin: { position: 'sidebar' },
      options: [
        { label: 'Hírek', value: 'hírek' },
        { label: 'Vélemény', value: 'vélemény' },
        { label: 'Töltés', value: 'töltés' },
        { label: 'Útmutató', value: 'útmutató' },
      ],
    },
    ...editorialFields,
    {
      name: 'relatedTest',
      type: 'relationship',
      relationTo: 'tests',
      label: 'Kapcsolódó teszt',
      admin: { position: 'sidebar' },
    },
  ],
};
