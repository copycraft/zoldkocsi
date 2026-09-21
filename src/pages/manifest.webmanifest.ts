/**
 * A webalkalmazas-leiro: ettol lehet a lapot a kezdokepernyore tenni.
 *
 * Nem statikus fajl a public/-ban, hanem vegpont, mert a gyorsgombok a
 * rovatokbol keszulnek. Ha egyszer uj rovat szuletik, az itt is megjelenik,
 * es nem kell eszben tartani, hogy egy JSON-t is at kell irni.
 */
import type { APIRoute } from 'astro';
import { SITE } from '../lib/seo';
import { CATEGORIES } from '../lib/taxonomy';

/* A leiro szineinek egyeznie kell a temaval, kulonben a nyito kepernyo
   egy pillanatra mas szinu, mint a betolto oldal. Forras: src/styles/tokens.css */
const INK = '#0b1115'; // --color-ink: a felso sav es az allapotsor
const BG = '#eef2f7'; // --color-bg: a lap hattere, ezt latni inditaskor

const icon = (src: string, size: number, purpose?: 'maskable') => ({
  src,
  sizes: `${size}x${size}`,
  type: 'image/png',
  ...(purpose ? { purpose } : {}),
});

/** A negy legfontosabb rovat gyorsgombnak: az ikon hosszan nyomva jelennek meg. */
const shortcuts = (['teszt', 'hírek', 'töltés', 'útmutató'] as const).map((key) => {
  const c = CATEGORIES[key];
  return {
    name: c.plural,
    short_name: c.label,
    description: c.seoLead,
    url: `/${c.slug}/`,
    icons: [icon('/icon-192.png', 192)],
  };
});

export const GET: APIRoute = () =>
  new Response(
    JSON.stringify(
      {
        id: '/',
        name: `${SITE.name} — ${SITE.tagline}`,
        short_name: SITE.name,
        description: SITE.description,
        lang: 'hu',
        dir: 'ltr',
        categories: ['news', 'magazines'],

        start_url: '/',
        scope: '/',
        display: 'standalone',
        // Ha a bongeszo tudja, kapjon vekony cimsort a teljes elrejtes helyett:
        // egy magazinban a megoszthato cim tobbet er, mint a par pixel hely.
        display_override: ['standalone', 'minimal-ui'],

        theme_color: INK,
        background_color: BG,

        shortcuts,

        icons: [
          icon('/icon-192.png', 192),
          icon('/icon-512.png', 512),
          // Az Android sajat alaku maszkot tesz az ikonra, es csak a kozepso
          // 80% garantaltan lathato. Ezen a valtozaton ezert kisebb a "ZK".
          icon('/icon-maskable-192.png', 192, 'maskable'),
          icon('/icon-maskable-512.png', 512, 'maskable'),
        ],

        // Ezektol lesz a telepitesi ablak a reszletes valtozat: cim, leiras
        // es kepek — a szukszavu "Hozzaadas a kezdokepernyohoz" helyett.
        screenshots: [
          {
            src: '/screenshots/asztali.png',
            sizes: '1280x800',
            type: 'image/png',
            form_factor: 'wide',
            label: 'A Zöldkocsi főoldala',
          },
          {
            src: '/screenshots/mobil.png',
            sizes: '390x844',
            type: 'image/png',
            form_factor: 'narrow',
            label: 'Cikk olvasása telefonon',
          },
        ],
      },
      null,
      2,
    ),
    { headers: { 'Content-Type': 'application/manifest+json; charset=utf-8' } },
  );
