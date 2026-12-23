import type { CollectionConfig } from 'payload';
import { slugify } from '../lib/slug';
import { VIDEOK_DIR } from '../lib/utak';

/**
 * A videók NEM oda mennek, ahova a képek.
 *
 * A képek a src/assets/uploads alatt élnek, mert az astro:assets a buildeléskor
 * átméretezi és AVIF-ra váltja őket. Egy videóval ezt nem tudja kezdeni, és
 * nem is kell: a videót változatlanul kell kiszolgálni. Ezért a public/video
 * alá kerül, ahonnan a build szó szerint másolja át.
 */

/**
 * Mekkora videót engedünk.
 *
 * Amíg a lapot a Cloudflare Pages szolgálja ki, ez kemény korlát: a Pages
 * egyetlen fájlra 25 MiB-ot enged, és egy nagyobb videónál a feltöltés még
 * sikerülne, de a kitevés hasalna el — videóstul.
 *
 * A saját kiszolgálón (server/) ez a korlát megszűnik, ott csak a lemez és a
 * feltöltés ideje számít. Ezért állítható: az átállás után fel lehet vinni,
 * a MAX_VIDEO_MB környezeti változóval.
 */
const MAX_BAJT = (Number(process.env.MAX_VIDEO_MB) || 24) * 1024 * 1024;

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
    staticDir: VIDEOK_DIR,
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
          const hatar = Math.round(MAX_BAJT / 1024 / 1024);
          throw new Error(
            `Ez a videó ${meret} MB, a határ ${hatar} MB. ` +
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
