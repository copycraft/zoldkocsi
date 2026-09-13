/**
 * Pillanatnyi fogado: a bongeszo canvasabol erkezo PNG-t fajlba irja.
 * Azert kell, mert a favicont a VALODI Space Grotesk fajlbol rendereljuk,
 * azt pedig csak egy bongeszo tudja betolteni — a sharp SVG-motorja nem.
 *
 *   node scripts/icon-receiver.mjs
 */
import { createServer } from 'node:http';
import { writeFile } from 'node:fs/promises';

const OUT = process.argv[2] ?? 'scripts/icon-source.png';

const server = createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'content-type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.writeHead(405).end('csak POST');
    return;
  }

  const chunks = [];
  req.on('data', (c) => chunks.push(c));
  req.on('end', async () => {
    const dataUrl = Buffer.concat(chunks).toString('utf8');
    const b64 = dataUrl.replace(/^data:image\/png;base64,/, '');
    await writeFile(OUT, Buffer.from(b64, 'base64'));
    res.writeHead(200).end('ok');
    console.log('kiirva: ' + OUT);
    server.close();
  });
});

server.listen(4322, '127.0.0.1', () => console.log('fogado indult a 4322-on'));
