import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import rehypeFigure from './src/lib/rehype-figure.mjs';
import remarkUploads from './src/lib/remark-uploads.mjs';

export default defineConfig({
  // Canonical URLs, sitemap and JSON-LD are built from this. Override with
  // SITE_URL when deploying somewhere else (a *.pages.dev preview, staging),
  // otherwise every canonical would point at production from a preview build.
  site: process.env.SITE_URL ?? 'https://zoldkocsi.hu',

  // Static output: dist/ is a folder of HTML files. Nothing runs per request.
  output: 'static',

  // Hungarian-first publication.
  i18n: { defaultLocale: 'hu', locales: ['hu'] },

  image: {
    // Lean variant strategy: Cloudflare Pages caps a deployment at 20k files,
    // and every width x format is one file. 3 widths is enough for 1x/2x.
    breakpoints: [640, 1024, 1600],

    // Az Astro sajat reszponziv elrendezese (layout: constrained) height:auto-t
    // tesz minden kepre, es ezzel felulirja a sajat h-full osztalyunkat. Mi
    // viszont mindenhol kepararanyos dobozt hasznalunk object-cover-rel, tehat
    // a kettő egymas ellen dolgozik: a kep nem tolti ki a dobozt, es alatta
    // ures sav marad. A meretezest a sajat osztalyaink vegzik.
  },

  markdown: {
    // A szovegbe tett kepek <figure>+<figcaption> parba kerulnek,
    // a Markdown cim-reszebol: ![alt](kep.jpg "kepalairas")
    // A csupasz fajlnevet kiegesziti az uploads utvonallal: eleg a fajlnev.
    remarkPlugins: [remarkUploads],
    rehypePlugins: [rehypeFigure],
  },

  build: {
    inlineStylesheets: 'auto',
    format: 'directory',
  },

  prefetch: {
    // Speculative prefetch on hover -> article opens feel instant for ~1kB.
    prefetchAll: true,
    defaultStrategy: 'hover',
  },

  integrations: [sitemap({ i18n: { defaultLocale: 'hu', locales: { hu: 'hu-HU' } } })],

  vite: { plugins: [tailwindcss()] },
});
