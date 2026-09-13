import type { MetadataRoute } from 'next';

/**
 * Makes the admin installable as a desktop/phone app: its own window, its own
 * icon, no browser chrome. There is no native Payload app — this is the closest
 * thing, and it costs nothing at runtime.
 *
 * Install: Chrome/Edge -> the install icon in the address bar (or ⋮ -> Cast,
 * save and share -> Install page as app). iOS Safari -> Share -> Add to Home Screen.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Zöldkocsi szerkesztő',
    short_name: 'Zöldkocsi',
    description: 'A Zöldkocsi szerkesztőfelülete — cikkek, tesztek, mérések.',
    start_url: '/admin',
    scope: '/',
    display: 'standalone',
    background_color: '#0B1115',
    theme_color: '#0B1115',
    lang: 'hu',
    orientation: 'any',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
