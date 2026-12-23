import type { CollectionConfig } from 'payload';
import { slugify } from '../lib/slug';
import { KEPEK_DIR } from '../lib/utak';

/**
 * A feltoltott kepek az Astro projekt src/assets/uploads mappajaba kerulnek,
 * hogy az astro:assets a buildeleskor az EREDETIT dolgozza fel (AVIF/WebP
 * valtozatok, meret, hashelt fajlnev). A Payload nem tart sajat szarmazekot:
 * a kepatalakitas a buildele, egyetlen lancban.
 *
 * A pontos hely a tartalom gyokeretol fugg (lasd lib/utak.ts): a konteneren
 * ez a tartos tarolon levo klon, nem a futtatokonyvtar.
 */

/**
 * A feltoltott fajlnev tisztitasa: ekezet, szokoz es zarojel nelkul.
 *
 * "Kepernyokep 2026-09-14 163433.png" -> "kepernyokep-2026-09-14-163433.png"
 *
 * A szokozos fajlnevre a Markdownban szogletes zarojel kellene
 * ![alt](<fajl nev.png>), az ekezetes pedig URL-kodolva jelenik meg a
 * linkekben. Egyik sem olyasmi, amivel egy szerkesztonek foglalkoznia kell.
 */
function cleanFilename(name: string): string {
  const dot = name.lastIndexOf('.');
  const base = dot > 0 ? name.slice(0, dot) : name;
  const ext = dot > 0 ? name.slice(dot).toLowerCase() : '';
  return (slugify(base) || 'kep') + ext;
}

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Kép', plural: 'Képek' },
  upload: {
    staticDir: KEPEK_DIR,
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    // One small preview for the admin list only; never shipped to readers.
    imageSizes: [{ name: 'admin', width: 640, height: 400, position: 'centre' }],
    adminThumbnail: 'admin',
  },
  hooks: {
    beforeOperation: [
      ({ req, operation }) => {
        if ((operation === 'create' || operation === 'update') && req.file) {
          req.file.name = cleanFilename(req.file.name);
        }
      },
    ],
  },

  admin: { useAsTitle: 'alt', defaultColumns: ['alt', 'credit', 'filename'] },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      label: 'Alt szöveg',
      admin: {
        description:
          'Mi látható a képen? Képernyőolvasóknak és a Google-nek szól. Pl. „BMW i4 egy Szeged környéki országúton”.',
      },
    },
    {
      name: 'credit',
      type: 'text',
      label: 'Fotó forrása',
      admin: { description: 'Pl. „Zöldkocsi” vagy a gyártó neve.' },
    },
    {
      // Nem tárol semmit: a fájlnévből és az alt mezőből állítja össze a
      // cikkbe másolható hivatkozást. Az alt és a forrás FÖLÖTT nem lehet,
      // mert azok értékéből dolgozik.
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

