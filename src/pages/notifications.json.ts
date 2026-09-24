/**
 * A legfrissebb cikk, az értesítésekhez.
 *
 * Két dolog olvassa:
 *
 * 1. A Worker (push/), tízpercenként: ha a `url` más, mint amit utoljára
 *    látott, értesítést küld a feliratkozóknak.
 * 2. A service worker, amikor megérkezik az értesítés: a push maga ÜRES, a
 *    szöveget innen szedi.
 *
 * Miért üres a push? Mert titkosított tartalommal a küldés lényegesen
 * bonyolultabb (ECDH + HKDF + AES-GCM kézzel, a Worker futtatókörnyezetében),
 * és minden egyes hiba néma: az értesítés egyszerűen nem érkezik meg. Így a
 * küldés csak egy jelzés, a tartalmat a böngésző kéri le innen — ehhez amúgy
 * is online kell lennie.
 */
import type { APIRoute } from 'astro';
import { getFeed } from '../lib/content';
import { CATEGORIES } from '../lib/taxonomy';
import { SITE } from '../lib/seo';

export const GET: APIRoute = async () => {
  const feed = await getFeed();
  const ujdonsag = feed[0];

  if (!ujdonsag) {
    return new Response(JSON.stringify({ ures: true }), {
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }

  return new Response(
    JSON.stringify(
      {
        url: SITE.url + ujdonsag.url,
        cim: ujdonsag.title,
        felvezeto: ujdonsag.lead,
        rovat: CATEGORIES[ujdonsag.category].label,
        megjelent: ujdonsag.publishedAt.toISOString(),
        // A megosztókép már úgyis legyártva áll: ez kerül az értesítésbe is,
        // hogy ne kelljen külön méretet gyártani hozzá.
        kep: SITE.url + '/og/' + ujdonsag.id + '.jpg',
      },
      null,
      2,
    ),
    { headers: { 'Content-Type': 'application/json; charset=utf-8' } },
  );
};
