/**
 * Demo content generator. Writes sample Markdown into src/content so the
 * homepage bands (1 featured split + 4 cards per category) have real content.
 * Not part of the build — run by hand:  node scripts/seed-content.mjs
 */
import { writeFile } from 'node:fs/promises';
import { articles } from './seed-articles.mjs';

const J = JSON.stringify;

const tests = [
  {
    slug: 'tesla-model-3-long-range-teszt',
    title: 'Tesla Model 3 Long Range teszt — még mindig ez a mérce?',
    lead: 'Hat éve ez az autó határozta meg, mit várunk egy elektromos középkategóriástól. Megnéztük, mit tud 2026-ban, magyar utakon.',
    img: 'tesla-m3',
    date: '2026-09-11',
    min: 10,
    featured: true,
    tags: ['Tesla', 'limuzin', 'autópálya'],
    vehicle: { make: 'Tesla', model: 'Model 3', variant: 'Long Range', year: 2026, batteryKwh: 79, drivetrain: 'AWD', powerKw: 324, priceHuf: 21500000 },
    m: { cReal: 16.8, cWltp: 14.9, rReal: 468, rClaimed: 629, ch: 27, peak: 250, ac: 11, amb: 12 },
    verdict: {
      score: 8.9,
      pros: ['A mezőny legjobb fogyasztása autópályán', 'Töltőhálózat, ami tényleg működik', 'Szoftver, ami nem akad'],
      cons: ['A futómű még mindig kemény', 'Az irányjelző kar hiánya idegesítő', 'A belső anyagok az ár alatt vannak'],
    },
    body: [
      'A Model 3 az az autó, amihez mindenki mást hasonlítunk. Nem azért, mert mindenben a legjobb, hanem mert hat éve következetesen ugyanazt csinálja: keveset fogyaszt, gyorsan tölt, és nem hagy az út szélén.',
      '## Fogyasztás',
      'A 16,8 kWh/100 km a mezőny legjobbja, és ezt nem egy óvatos városi körön hoztuk, hanem a szokásos M5-ös vegyes útvonalon. A hosszú, lapos orr és a 0,219-es légellenállási együttható autópályán fizet ki igazán.',
      '## Töltés',
      'A 10 → 80% huszonhét perc. Ami ennél fontosabb: a görbe lapos. Negyven százalékig tartja a 250 kW-ot, és hatvan fölött sem esik be drasztikusan. Egy Szeged–Bécs úton ez egyetlen megállót jelent.',
      '## Amit nem szeretünk',
      'A futómű továbbra is kemény, a magyar másodrendű utakon ez fárasztó. Az irányjelző kar elhagyása pedig olyan döntés, amit senki nem kért.',
    ],
  },
  {
    slug: 'byd-seal-excellence-teszt',
    title: 'BYD Seal Excellence teszt — a kínai autó, ami nem kér bocsánatot',
    lead: 'Kétszáz lóerővel több, mint amennyi kell, és egy akkumulátor, ami nem fél a hidegtől. A kérdés az, mennyit kér ezért cserébe.',
    img: 'byd-seal',
    date: '2026-09-05',
    min: 8,
    tags: ['BYD', 'limuzin', 'Kína'],
    vehicle: { make: 'BYD', model: 'Seal', variant: 'Excellence AWD', year: 2026, batteryKwh: 82.5, drivetrain: 'AWD', powerKw: 390, priceHuf: 19900000 },
    m: { cReal: 19.7, cWltp: 18.2, rReal: 419, rClaimed: 520, ch: 31, peak: 150, ac: 11, amb: 11 },
    verdict: {
      score: 8.1,
      pros: ['Vaskos felszereltség az árban', 'LFP akku, ami télen is korrekt', 'Csendes utastér'],
      cons: ['A 150 kW-os csúcs 2026-ban kevés', 'A fogyasztás a súly miatt magas', 'A szoftver helyenként lassú'],
    },
    body: [
      'A Seal nem próbál európai autónak látszani. Nagy, nehéz, erős, és tele van olyan felszereltséggel, amiért máshol külön fizetnél.',
      '## A blade akku',
      'Az LFP kémia hidegben hagyományosan gyengébb, de a BYD cellaszerkezete sokat javít ezen. Tizenegy fokban 19,7 kWh-t mértünk, ami a 2,2 tonnás tömeghez képest rendben van.',
      '## Ahol lemarad',
      'A 150 kW-os töltési csúcs ma már nem versenyképes. A 31 perces 10–80% nem rossz, de a nagy akku miatt kevesebb kilométert jelent, mint egy kisebb, gyorsabban töltő autónál.',
    ],
  },
  {
    slug: 'kia-ev3-long-range-teszt',
    title: 'Kia EV3 teszt — ennyi elég is lehet',
    lead: 'Kompakt, egyszerű, és olyan hatótávot hoz, amivel a legtöbb magyar család soha nem lát nyilvános töltőt.',
    img: 'kia-ev3',
    date: '2026-08-30',
    min: 7,
    tags: ['Kia', 'crossover', 'családi'],
    vehicle: { make: 'Kia', model: 'EV3', variant: 'Long Range', year: 2026, batteryKwh: 81.4, drivetrain: 'FWD', powerKw: 150, priceHuf: 16900000 },
    m: { cReal: 15.9, cWltp: 14.8, rReal: 487, rClaimed: 605, ch: 32, peak: 128, ac: 11, amb: 16 },
    verdict: {
      score: 8.6,
      pros: ['A 487 km valós hatótáv a kategória csúcsa', 'Alacsony fogyasztás városban is', 'Használható méret magyar parkolókhoz'],
      cons: ['A 128 kW-os töltési csúcs szerény', 'Az előkerék-hajtás nedves úton kapar'],
    },
    body: [
      'Az EV3 nem akar sportos lenni, és pont ezért jó. 150 kW bőven elég egy 1,9 tonnás crossoverhez, a fogyasztás pedig ebből következik.',
      '## A szám, ami számít',
      'A 487 kilométeres valós hatótáv azt jelenti, hogy Szegedről Budapestre és vissza kényelmesen megvan, töltés nélkül. Ez az a pont, ahol az elektromos autó megszűnik tervezési feladat lenni.',
      '## Csere a töltésnél',
      'A viszonylag lassú, 128 kW-os töltés a kompromisszum. Ha sokat autópályázol, ez fájni fog; ha otthon töltesz, soha nem veszed észre.',
    ],
  },
];

function editorialLines(a, category) {
  return [
    'title: ' + J(a.title),
    'lead: ' + J(a.lead),
    'publishedAt: ' + a.date,
    'author: "Vastag Koppány"',
    'readingMinutes: ' + a.min,
    'category: ' + J(category),
    a.featured ? 'featured: true' : null,
    'tags: [' + a.tags.map(J).join(', ') + ']',
    'hero:',
    '  src: "../../assets/' + a.img + '.jpg"',
    '  alt: ' + J(a.title.split('—')[0].trim() + ' — illusztráció'),
    '  credit: "Zöldkocsi"',
  ].filter(Boolean);
}

let count = 0;

for (const t of tests) {
  const lines = [
    '---',
    ...editorialLines(t, 'teszt'),
    'vehicle:',
    '  make: ' + J(t.vehicle.make),
    '  model: ' + J(t.vehicle.model),
    '  variant: ' + J(t.vehicle.variant),
    '  year: ' + t.vehicle.year,
    '  batteryKwh: ' + t.vehicle.batteryKwh,
    '  drivetrain: ' + J(t.vehicle.drivetrain),
    '  powerKw: ' + t.vehicle.powerKw,
    '  priceHuf: ' + t.vehicle.priceHuf,
    'measurements:',
    '  consumption:',
    '    real: ' + t.m.cReal,
    '    wltp: ' + t.m.cWltp,
    '  range:',
    '    real: ' + t.m.rReal,
    '    claimed: ' + t.m.rClaimed,
    '  charging:',
    '    tenToEighty: ' + t.m.ch,
    '    peakKw: ' + t.m.peak,
    '    acKw: ' + t.m.ac,
    '  conditions:',
    '    ambientC: ' + t.m.amb,
    '    route: "M5 autópálya + városi vegyes"',
    '    testedOn: ' + t.date,
    'verdict:',
    '  score: ' + t.verdict.score,
    '  pros:',
    ...t.verdict.pros.map((p) => '    - ' + J(p)),
    '  cons:',
    ...t.verdict.cons.map((c) => '    - ' + J(c)),
    '---',
    '',
    t.body.join('\n\n'),
    '',
  ];
  await writeFile('src/content/tests/' + t.slug + '.md', lines.join('\n'), 'utf8');
  count++;
}

for (const a of articles) {
  const lines = ['---', ...editorialLines(a, a.cat), '---', '', a.body.join('\n\n'), ''];
  await writeFile('src/content/articles/' + a.slug + '.md', lines.join('\n'), 'utf8');
  count++;
}

console.log(count + ' fájl kiírva');
