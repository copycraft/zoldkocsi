import path from 'node:path';

/**
 * Hova írja a szerkesztő a tartalmat.
 *
 * Ez NEM mindig a repó, amiből a szerkesztő fut. A konténerben a Threedify
 * saját, cserélhető munkapéldányából indul a kód, a cikkeknek és a képeknek
 * viszont túl kell élniük egy újratelepítést — azok a tartós tárolón lévő
 * klónba mennek (/data/repo), és onnan kerülnek a gitbe.
 *
 * A gépen fejlesztve az alapértelmezés a repó gyökere, egy szinttel feljebb.
 */
export const ASTRO_ROOT = path.resolve(process.cwd(), process.env.ASTRO_ROOT ?? '..');

/** A feltöltött képek: innen dolgozik az astro:assets a buildeléskor. */
export const KEPEK_DIR = path.join(ASTRO_ROOT, 'src/assets/uploads');

/** A videók: ezeket a build változatlanul másolja át. */
export const VIDEOK_DIR = path.join(ASTRO_ROOT, 'public/video');
