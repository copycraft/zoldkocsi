import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { CollectionConfig } from 'payload';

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
  ],
};
