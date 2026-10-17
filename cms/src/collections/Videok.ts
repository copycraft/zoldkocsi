import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { CollectionConfig } from 'payload';
import { slugify } from '../lib/slug';

const dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * A videók NEM oda mennek, ahova a képek.
 *
 * A képek a src/assets/uploads alatt élnek, mert az astro:assets a buildeléskor
 * átméretezi és AVIF-ra váltja őket. Egy videóval ezt nem tudja kezdeni, és
 * nem is kell: a videót változatlanul kell kiszolgálni. Ezért a public/video
 * alá kerül, ahonnan a build szó szerint másolja át.
 */
const VIDEO_DIR = path.resolve(dirname, '../../../public/video');

/**
 * A Cloudflare Pages egyetlen fájlra 25 MiB-ot enged. Ennél nagyobb videót
 * nem lehet kitenni — a feltöltés sikerülne, a deploy hasalna el.
 *
 * Nem a határon állunk meg: a maradék a biztonsági sáv.
 */
const MAX_BAJT = 24 * 1024 * 1024;

function cleanFilename(name: string): string {
  const dot = name.lastIndexOf('.');
  const base = dot > 0 ? name.slice(0, dot) : name;
  const ext = dot > 0 ? name.slice(dot).toLowerCase() : '';
  return (slugify(base) || 'video') + ext;
}

export const Videok: CollectionConfig = {
  slug: 'videok',
  labels: { singular: 'Videó', plural: 'Videók' },
  upload: {
    staticDir: VIDEO_DIR,
    mimeTypes: ['video/mp4', 'video/webm', 'video/quicktime'],
    // Nincs imageSizes és nincs adminThumbnail: a sharp videóval nem tud
    // mit kezdeni, és nem is próbálkozik vele.
  },
  hooks: {
    beforeOperation: [
      ({ req, operation }) => {
        if ((operation !== 'create' && operation !== 'update') || !req.file) return;

        if (req.file.size > MAX_BAJT) {
          const meret = Math.round((req.file.size / 1024 / 1024) * 10) / 10;
          throw new Error(
            `Ez a videó ${meret} MB, a határ 24 MB. A Cloudflare egyetlen fájlra ` +
              '25 MiB-ot enged, ennél nagyobbat nem tudna kiszolgálni. ' +
              'Vágd rövidebbre, vagy tömörítsd kisebbre.',
          );
        }

        req.file.name = cleanFilename(req.file.name);
      },
    ],
  },

  admin: { useAsTitle: 'alt', defaultColumns: ['alt', 'credit', 'filename'] },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      label: 'Mi látható a videón?',
      admin: {
        description:
          'Rövid leírás. Ez lesz a lejátszó címkéje a képernyőolvasóknak. Pl. „A Topolino kipakolása a töltőnél”.',
      },
    },
    {
      name: 'credit',
      type: 'text',
      label: 'Videó forrása',
      admin: { description: 'Pl. „Zöldkocsi” vagy a gyártó neve.' },
    },
    {
      name: 'beszuras',
      type: 'ui',
      admin: {
        components: {
          Field: '@/components/MediaMarkdown#MediaMarkdown',
        },
      },
    },
  ],
};
