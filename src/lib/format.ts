/** Hungarian formatting: decimal comma, space thousands separator, "2026. szeptember 12." */

const dateLong = new Intl.DateTimeFormat('hu-HU', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});

const dateShort = new Intl.DateTimeFormat('hu-HU', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const dateTime = new Intl.DateTimeFormat('hu-HU', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
});

export const formatDate = (d: Date) => dateLong.format(d);

/** "2026. 09. 13. 17:41" — ha nincs pontos ora, csak a nap latszik. */
export const formatDateTime = (d: Date) =>
  d.getHours() === 0 && d.getMinutes() === 0 ? dateShort.format(d) : dateTime.format(d);
export const formatDateShort = (d: Date) => dateShort.format(d);
export const isoDate = (d: Date) => d.toISOString();

export const num = (value: number, fractionDigits = 0) =>
  new Intl.NumberFormat('hu-HU', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);

export const huf = (value: number) =>
  new Intl.NumberFormat('hu-HU', {
    style: 'currency',
    currency: 'HUF',
    maximumFractionDigits: 0,
  }).format(value);

/** "8 perc olvasás" */
export const readingTime = (minutes: number) => `${minutes} perc olvasás`;

/** Deviation of our measured value from the manufacturer claim, e.g. -13% range. */
export const deviation = (real: number, claimed?: number) => {
  if (!claimed) return null;
  const pct = Math.round(((real - claimed) / claimed) * 100);
  return { pct, label: `${pct > 0 ? '+' : ''}${pct}%` };
};
