import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildConfig } from 'payload';
import { postgresAdapter } from '@payloadcms/db-postgres';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import { hu } from '@payloadcms/translations/languages/hu';

import { Users } from './collections/Users';
import { Media } from './collections/Media';
import { Tests } from './collections/Tests';
import { Articles } from './collections/Articles';

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default buildConfig({
  serverURL: process.env.PAYLOAD_PUBLIC_SERVER_URL || 'http://localhost:3001',

  admin: {
    user: Users.slug,
    meta: {
      titleSuffix: ' — Zöldkocsi szerkesztő',
    },
  },

  collections: [Tests, Articles, Media, Users],

  // Required by Payload, but no collection uses a richText field:
  // article bodies are Markdown in a code field, so the content stays portable.
  editor: lexicalEditor({}),

  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URI },
  }),

  secret: process.env.PAYLOAD_SECRET || '',

  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },

  // Hungarian admin UI.
  i18n: { supportedLanguages: { hu }, fallbackLanguage: 'hu' },

  sharp: (await import('sharp')).default,
});
