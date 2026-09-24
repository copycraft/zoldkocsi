import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { CollectionConfig } from 'payload';
import { slugify } from '../lib/slug';

const dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Uploads land in the Astro project's src/assets/uploads, so astro:assets
 * processes the ORIGINAL at build time (AVIF/WebP variants, intrinsic size,
 * hashed filenames). Payload keeps no derivatives of its own: the build owns
 * image transformation, one pipeline.
 *
 * staticDir is resolved relative to the CONFIG FILE, not the cwd — so this is
 * computed absolutely to avoid landing inside cms/src/.
 */
const UPLOAD_DIR = path.resolve(dirname, '../../../src/assets/uploads');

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
    staticDir: UPLOAD_DIR,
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

