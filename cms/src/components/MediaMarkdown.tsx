'use client';

/**
 * Másolható Markdown-hivatkozás a kép adatlapján.
 *
 * A behúzás a cikkszerkesztőben megoldja az ÚJ képeket. Ez a másik irány: egy
 * már feltöltött képet is be kell tudni tenni egy szövegbe anélkül, hogy a
 * fájlnevet kézzel kellene átgépelni — az elgépelt fájlnév néma hiba, a kép
 * egyszerűen nem jelenik meg.
 *
 * A szöveg élőben követi az alt és a forrás mezőt, tehát amit itt látsz, az
 * pontosan az, ami a vágólapra kerül.
 */

import React, { useState } from 'react';
import { useFormFields } from '@payloadcms/ui';

/**
 * Vágólapra másolás.
 *
 * Nem elég a navigator.clipboard: az csak biztonságos környezetben létezik.
 * Az admin viszont helyi IP-n is elérhető (http://192.168.x.x:3001), ami NEM
 * az — ott a modern API nem is létezik, és a gomb némán nem csinálna semmit.
 * Ezért van a régi execCommand tartaléknak.
 */
async function masol(szoveg: string): Promise<boolean> {
  try {
    if (window.isSecureContext && navigator.clipboard) {
      await navigator.clipboard.writeText(szoveg);
      return true;
    }
  } catch {
    /* megy tovább a tartalékra */
  }

  try {
    const doboz = document.createElement('textarea');
    doboz.value = szoveg;
    doboz.setAttribute('readonly', '');
    doboz.style.position = 'fixed';
    doboz.style.top = '-1000px';
    document.body.appendChild(doboz);
    doboz.select();
    const siker = document.execCommand('copy');
    document.body.removeChild(doboz);
    return siker;
  } catch {
    return false;
  }
}

/**
 * Az alt szövegben a szögletes zárójel lezárná a hivatkozást, a képaláírásban
 * pedig az idézőjel zárná le a címet — mindkettő némán törné el a képet.
 * A szerkesztő nem hibaüzenetet kapna, hanem egy cikket kép nélkül.
 */
const altVed = (s: string) => s.replace(/([[\]\\])/g, '\\$1');
const cimVed = (s: string) => s.replace(/(["\\])/g, '\\$1');

const Sor: React.FC<{ cimke: string; szoveg: string }> = ({ cimke, szoveg }) => {
  const [allapot, setAllapot] = useState<'alap' | 'kesz' | 'hiba'>('alap');

  const kattint = async () => {
    const siker = await masol(szoveg);
    setAllapot(siker ? 'kesz' : 'hiba');
    window.setTimeout(() => setAllapot('alap'), 2500);
  };

  return (
    <div className="zk-mdlink__sor">
      <span className="zk-mdlink__cimke">{cimke}</span>
      <code className="zk-mdlink__kod">{szoveg}</code>
      <button type="button" className="btn btn--style-secondary btn--size-small" onClick={kattint}>
        {allapot === 'kesz' ? 'Kimásolva' : allapot === 'hiba' ? 'Jelöld ki kézzel' : 'Másolás'}
      </button>
    </div>
  );
};

export const MediaMarkdown: React.FC = () => {
  const filename = useFormFields(([fields]) => fields?.filename?.value as string | undefined);
  const alt = useFormFields(([fields]) => fields?.alt?.value as string | undefined);
  const credit = useFormFields(([fields]) => fields?.credit?.value as string | undefined);

  if (!filename) {
    return (
      <div className="field-type zk-mdlink">
        <p className="field-description">
          Mentés után itt jelenik meg a szövegbe másolható hivatkozás.
        </p>
      </div>
    );
  }

  // Az alt a cikkben megjelenő leírás. Ha üres, marad egy helyőrző, hogy a
  // szerkesztő lássa: ezt ki kell töltenie — üres alt szöveggel nem szabad
  // képet kitenni.
  // Videónál ugyanaz a Markdown-jelölés, csak a kiterjesztés más — a lap
  // abból tudja, hogy lejátszót kell belőle csinálnia, nem képet.
  const video = /\.(mp4|webm|mov|m4v)$/i.test(filename);

  const altSzoveg = altVed(
    (alt ?? '').trim() || (video ? 'Mi látszik a videón' : 'Mi látszik a képen'),
  );
  const alap = '![' + altSzoveg + '](' + filename + ')';
  const forras = credit?.trim();
  const forrassal = forras
    ? '![' + altSzoveg + '](' + filename + ' "' + cimVed(forras) + '")'
    : null;

  return (
    <div className="field-type zk-mdlink">
      <label className="field-label">Beillesztés cikkbe</label>

      <Sor cimke={video ? 'Videó' : 'Kép'} szoveg={alap} />
      {forrassal && <Sor cimke="Felirattal" szoveg={forrassal} />}

      <p className="field-description">
        Másold be a cikk szövegébe, külön sorba. Új képnél egyszerűbb, ha a fájlt
        egyenesen a szövegmezőbe húzod.
      </p>
    </div>
  );
};

export default MediaMarkdown;
