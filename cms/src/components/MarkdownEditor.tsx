'use client';

/**
 * A cikkszöveg szerkesztője.
 *
 * A Payload gyári `code` mezője egy Monaco-szerkesztőt tesz ide: kódszínezés,
 * sorszámok, automatikus zárójelezés. Cikkíráshoz ez inkább útban van, és ami
 * fontosabb: nem lehet képet ejteni bele.
 *
 * Ez a változat egy sima szövegmező, amibe a képet BE LEHET HÚZNI (vagy
 * beilleszteni a vágólapról, ami képernyőképnél a gyorsabb út). A kép feltöltődik
 * a Képek közé, és a hivatkozás a kurzor helyére kerül — a szerkesztőnek nem kell
 * se fájlnevet megjegyeznie, se másik menüpontba átmennie.
 *
 * A mező típusa szándékosan maradt code: az adatbázisban ugyanaz a szöveges
 * oszlop, tehát nem kell migráció. Csak a megjelenítést cseréljük le.
 */

import React, { useCallback, useRef, useState } from 'react';
import { useField } from '@payloadcms/ui';

type Props = {
  path?: string;
  field?: {
    name?: string;
    label?: string;
    admin?: { description?: string };
  };
  readOnly?: boolean;
};

/** Ez kerül az alt szöveg helyére, és rögtön ki is jelöljük, hogy felülírható legyen. */
const ALT_HELYORZO = 'Mi látszik a képen';
const ALT_HELYORZO_VIDEO = 'Mi látszik a videón';

/**
 * A Cloudflare Pages egyetlen fájlra 25 MiB-ot enged, és ennél nagyobb videó
 * nem tudna kikerülni az oldalra. Jobb itt megállni, mint a feltöltés után
 * a deploynál — ott már csak egy hibaüzenet lenne, videó nélkül.
 */
const VIDEO_MAX = 24 * 1024 * 1024;

const videoE = (f: File) => f.type.startsWith('video/');

type Allapot =
  | { fajta: 'nyugalom' }
  | { fajta: 'feltoltes'; kesz: number; osszes: number }
  | { fajta: 'hiba'; uzenet: string };

/**
 * Feltölt egy fájlt a Képek közé, és visszaadja a végleges fájlnevet.
 *
 * A fájlnevet a szerver takarítja meg (ékezet, szóköz), ezért az onnan
 * visszakapott nevet használjuk, nem azt, amit a böngésző adott.
 */
async function feltolt(fajl: File): Promise<string> {
  if (videoE(fajl) && fajl.size > VIDEO_MAX) {
    const meret = Math.round((fajl.size / 1024 / 1024) * 10) / 10;
    throw new Error(
      `ez a videó ${meret} MB, a határ 24 MB. A Cloudflare egyetlen fájlra ` +
        '25 MiB-ot enged. Vágd rövidebbre, vagy tömörítsd kisebbre.',
    );
  }

  const urlap = new FormData();
  urlap.append('file', fajl);

  // Az alt kötelező. Itt a fájlnév megy be címkének: a cikkben megjelenő alt
  // szöveget a Markdownban írja a szerkesztő, ez csak a tárban azonosít.
  const pont = fajl.name.lastIndexOf('.');
  const cimke = (pont > 0 ? fajl.name.slice(0, pont) : fajl.name).trim() || 'fájl';
  urlap.append('_payload', JSON.stringify({ alt: cimke }));

  // A videó külön gyűjteménybe megy: a public/video alá, ahonnan a build
  // változatlanul másolja át. A képeket ezzel szemben az Astro dolgozza fel.
  const valasz = await fetch(videoE(fajl) ? '/api/videok' : '/api/media', {
    method: 'POST',
    body: urlap,
    credentials: 'include',
  });

  if (!valasz.ok) {
    let reszlet = '';
    try {
      const json = await valasz.json();
      reszlet = json?.errors?.[0]?.message ?? '';
    } catch {
      /* nem JSON — marad az üres részlet */
    }
    throw new Error(reszlet || 'A szerver ' + valasz.status + ' hibát adott.');
  }

  const json = await valasz.json();
  const nev = json?.doc?.filename;
  if (!nev) throw new Error('A feltöltés lefutott, de nem jött vissza fájlnév.');
  return nev as string;
}

/**
 * Gondoskodik róla, hogy a beszúrt kép SAJÁT bekezdésben álljon.
 *
 * Ha a kép szöveggel egy sorba kerül, a képaláírás nem jelenik meg, és a
 * keretezés is elmarad. A korábbi "---" eset után ez az a fajta hiba, ami
 * könnyen megtörténik, és nehéz észrevenni.
 */
function bekezdesbe(elotte: string, utana: string, blokk: string) {
  const elol =
    elotte.length === 0 || elotte.endsWith('\n\n') ? '' : elotte.endsWith('\n') ? '\n' : '\n\n';
  const hatul =
    utana.length === 0 || utana.startsWith('\n\n') ? '' : utana.startsWith('\n') ? '\n' : '\n\n';
  return { elol, hatul, egesz: elol + blokk + hatul };
}

export const MarkdownEditor: React.FC<Props> = ({ path, field, readOnly }) => {
  const mezo = path ?? field?.name ?? 'body';
  const { value, setValue } = useField<string>({ path: mezo });

  const ref = useRef<HTMLTextAreaElement | null>(null);
  const [huzas, setHuzas] = useState(false);
  const [allapot, setAllapot] = useState<Allapot>({ fajta: 'nyugalom' });

  const szoveg = typeof value === 'string' ? value : '';

  /** Feltölti a képeket, és a kurzor helyére szúrja a hivatkozásokat. */
  const kepeketBeszur = useCallback(
    async (fajlok: File[]) => {
      if (!fajlok.length || readOnly) return;

      const ta = ref.current;
      const kezdet = ta ? ta.selectionStart : szoveg.length;
      const veg = ta ? ta.selectionEnd : kezdet;

      setAllapot({ fajta: 'feltoltes', kesz: 0, osszes: fajlok.length });

      const sorok: string[] = [];
      try {
        for (let i = 0; i < fajlok.length; i++) {
          const nev = await feltolt(fajlok[i]);
          const helyorzo = videoE(fajlok[i]) ? ALT_HELYORZO_VIDEO : ALT_HELYORZO;
          sorok.push('![' + helyorzo + '](' + nev + ')');
          setAllapot({ fajta: 'feltoltes', kesz: i + 1, osszes: fajlok.length });
        }
      } catch (hiba) {
        setAllapot({
          fajta: 'hiba',
          uzenet: hiba instanceof Error ? hiba.message : 'Nem sikerült feltölteni.',
        });
        return;
      }

      const elotte = szoveg.slice(0, kezdet);
      const utana = szoveg.slice(veg);
      const { elol, egesz } = bekezdesbe(elotte, utana, sorok.join('\n\n'));

      setValue(elotte + egesz + utana);
      setAllapot({ fajta: 'nyugalom' });

      // Az első kép alt szövegét kijelöljük: aki ír, annak elég gépelnie,
      // hogy a helyőrző helyére kerüljön a valódi leírás.
      // Az ELSŐ fájl helyőrzőjét jelöljük ki, tehát annak a hosszával kell
      // számolni — videónál ez más, mint képnél.
      const elsoHelyorzo = videoE(fajlok[0]) ? ALT_HELYORZO_VIDEO : ALT_HELYORZO;
      const altKezdet = kezdet + elol.length + 2; // a "![" után

      requestAnimationFrame(() => {
        const t = ref.current;
        if (!t) return;
        t.focus();
        t.setSelectionRange(altKezdet, altKezdet + elsoHelyorzo.length);
      });
    },
    [szoveg, setValue, readOnly],
  );

  const kepekAt = (lista: FileList | null | undefined) =>
    Array.from(lista ?? []).filter(
      (f) => f.type.startsWith('image/') || f.type.startsWith('video/'),
    );

  return (
    <div className="field-type zk-md">
      <label className="field-label" htmlFor={'field-' + mezo}>
        {field?.label ?? 'Szöveg (Markdown)'}
        <span className="required">*</span>
      </label>

      <div
        className={huzas ? 'zk-md__doboz zk-md__doboz--huzas' : 'zk-md__doboz'}
        onDragOver={(e) => {
          if (!e.dataTransfer?.types?.includes('Files')) return;
          e.preventDefault();
          setHuzas(true);
        }}
        onDragLeave={(e) => {
          // A gyerekelemek fölött is fut a dragleave; csak akkor oltsuk el a
          // jelzést, ha tényleg elhagytuk a dobozt.
          if (e.currentTarget.contains(e.relatedTarget as Node)) return;
          setHuzas(false);
        }}
        onDrop={(e) => {
          const kepek = kepekAt(e.dataTransfer?.files);
          if (!kepek.length) return;
          e.preventDefault();
          setHuzas(false);
          void kepeketBeszur(kepek);
        }}
      >
        <textarea
          id={'field-' + mezo}
          ref={ref}
          className="zk-md__mezo"
          value={szoveg}
          readOnly={readOnly}
          spellCheck
          onChange={(e) => setValue(e.target.value)}
          onPaste={(e) => {
            const kepek = kepekAt(e.clipboardData?.files);
            if (!kepek.length) return;
            e.preventDefault();
            void kepeketBeszur(kepek);
          }}
        />

        {huzas && (
          <div className="zk-md__ejtes">
            <span>Engedd el — feltöltöm, és beszúrom ide</span>
          </div>
        )}
      </div>

      {allapot.fajta === 'feltoltes' && (
        <p className="zk-md__allapot">
          Feltöltés… {allapot.kesz}/{allapot.osszes}
        </p>
      )}

      {allapot.fajta === 'hiba' && (
        <p className="zk-md__allapot zk-md__allapot--hiba">
          Nem sikerült feltölteni: {allapot.uzenet}
        </p>
      )}

      <p className="field-description">
        Húzz ide képet vagy videót, vagy illeszd be a vágólapról — feltöltöm, és
        beszúrom a kurzor helyére. Videó legfeljebb 24 MB lehet.{' '}
        {field?.admin?.description}
      </p>
    </div>
  );
};

export default MarkdownEditor;
