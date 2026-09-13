import { mkdir, writeFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';

/**
 * Publishing writes a Markdown file into the Astro project and then triggers a build.
 *
 * Why files instead of an API loader:
 *   - the .md files are the same shape the repo already builds, so `npm run build`
 *     works with Postgres switched off
 *   - every publish is a git diff you can read, revert, and blame
 *   - no network hop, no auth token, no cache invalidation between CMS and build
 */

const ASTRO_ROOT = path.resolve(process.cwd(), process.env.ASTRO_ROOT ?? '..');

const DIRS = {
  test: path.join(ASTRO_ROOT, 'src/content/tests'),
  article: path.join(ASTRO_ROOT, 'src/content/articles'),
} as const;

type Kind = keyof typeof DIRS;

/* ---------- minimal YAML emitter (we control every value that reaches it) ---------- */

/** Characters that make a plain YAML scalar ambiguous or illegal. */
const hasSpecialChar = (s: string) => /[:#\-{}\[\]&*!|>'"%@`,?]|^\s|\s$|^$/.test(s);

/**
 * A string that would parse back as some OTHER type must be quoted, or the
 * round trip silently changes it: a trim level of "85" returns as the number
 * 85 and fails the content schema. Same class of bug as YAML's famous
 * Norway problem, where the country code NO comes back as false.
 */
const looksLikeOtherType = (s: string) =>
  /^[-+]?(\d[\d_]*)(\.\d*)?([eE][-+]?\d+)?$/.test(s) || // number
  /^0[xob][0-9a-fA-F_]+$/.test(s) || // hex / octal / binary
  /^(true|false|yes|no|on|off|null|~)$/i.test(s) || // boolean-ish / null
  /^\d{4}-\d{2}-\d{2}/.test(s); // date

const needsQuote = (s: string) => hasSpecialChar(s) || looksLikeOtherType(s);
// YAML double-quoted scalars use JSON escape rules, so this is exact and total.
const q = (s: string) => JSON.stringify(s);
const scalar = (v: unknown): string => {
  if (v === null || v === undefined) return 'null';
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  if (v instanceof Date) return v.toISOString();
  const s = String(v);
  return needsQuote(s) ? q(s) : s;
};

function yaml(value: unknown, indent = 0): string {
  const pad = ' '.repeat(indent);

  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    return (
      '\n' +
      value
        .map((v) =>
          v && typeof v === 'object' && !(v instanceof Date)
            ? `${pad}- ${yaml(v, indent + 2).trimStart()}`
            : `${pad}- ${scalar(v)}`,
        )
        .join('\n')
    );
  }

  if (value && typeof value === 'object' && !(value instanceof Date)) {
    const entries = Object.entries(value as Record<string, unknown>).filter(
      ([, v]) => v !== undefined && v !== null,
    );
    if (entries.length === 0) return '{}';
    return (
      '\n' +
      entries
        .map(([k, v]) => {
          const nested =
            (v && typeof v === 'object' && !(v instanceof Date)) || Array.isArray(v);
          return nested ? `${pad}${k}:${joiner(v, indent + 2)}` : `${pad}${k}: ${scalar(v)}`;
        })
        .join('\n')
    );
  }

  return scalar(value);
}

/**
 * A nested value renders either as an indented block (starts with a newline)
 * or as an inline flow scalar — "[]" / "{}" for the empty cases. The inline
 * form still needs the space after the colon, or the YAML is invalid:
 * "tags:[]" parses as a multiline key and blows up the build.
 */
const joiner = (value: unknown, indent: number) => {
  const out = yaml(value, indent);
  return out.startsWith('\n') ? out : ` ${out}`;
};

const frontmatter = (data: Record<string, unknown>) =>
  '---\n' +
  Object.entries(data)
    .filter(([, v]) => v !== undefined && v !== null)
    .map(([k, v]) => {
      const nested = (v && typeof v === 'object' && !(v instanceof Date)) || Array.isArray(v);
      return nested ? `${k}:${joiner(v, 2)}` : `${k}: ${scalar(v)}`;
    })
    .join('\n') +
  '\n---\n\n';

/* ---------------------------------- writing ---------------------------------- */

const isoDay = (v: unknown) =>
  v ? new Date(v as string).toISOString().slice(0, 10) : undefined;

/** Hero images live in src/assets/uploads; content files sit two levels deep. */
const heroPath = (filename: string) => `../../assets/uploads/${filename}`;

export async function writeEntry(kind: Kind, doc: any): Promise<string> {
  const media = doc.hero && typeof doc.hero === 'object' ? doc.hero : null;
  if (!media?.filename) {
    throw new Error(`"${doc.title}": nincs borítókép, így nem exportálható.`);
  }

  const common = {
    title: doc.title,
    lead: doc.lead,
    // Teljes idobelyeg, nem csak a nap: a cikkoldal szerzoi sora kiirja az
    // orat is, es egy hirnel az szamit. A nap alapu osszehasonlitas lent marad.
    publishedAt: doc.publishedAt ? new Date(doc.publishedAt).toISOString() : undefined,
    // Only a genuinely later DAY counts as an update; every save bumps the
    // timestamp, and "Frissítve" on a same-day first publish is just noise.
    updatedAt:
      doc.updatedAt && isoDay(doc.updatedAt) !== isoDay(doc.publishedAt)
        ? new Date(doc.updatedAt).toISOString()
        : undefined,
    author: doc.author,
    readingMinutes: doc.readingMinutes,
    category: kind === 'test' ? 'teszt' : doc.category,
    featured: Boolean(doc.featured),
    tags: (doc.tags ?? []).map((t: any) => t.tag ?? t).filter(Boolean),
    hero: {
      src: heroPath(media.filename),
      alt: media.alt,
      credit: media.credit,
    },
  };

  const data =
    kind === 'test'
      ? {
          ...common,
          vehicle: doc.vehicle,
          measurements: {
            consumption: {
              real: doc.measurements?.consumption?.real,
              wltp: doc.measurements?.consumption?.wltp,
            },
            range: {
              real: doc.measurements?.range?.real,
              claimed: doc.measurements?.range?.claimed,
            },
            charging: {
              tenToEighty: doc.measurements?.charging?.tenToEighty,
              peakKw: doc.measurements?.charging?.peakKw,
              acKw: doc.measurements?.charging?.acKw,
            },
            conditions: {
              ambientC: doc.measurements?.conditions?.ambientC,
              route: doc.measurements?.conditions?.route,
              testedOn: isoDay(doc.measurements?.conditions?.testedOn),
            },
          },
          verdict: {
            score: doc.verdict?.score,
            pros: (doc.verdict?.pros ?? []).map((p: any) => p.value ?? p).filter(Boolean),
            cons: (doc.verdict?.cons ?? []).map((c: any) => c.value ?? c).filter(Boolean),
          },
        }
      : {
          ...common,
          relatedTest: doc.relatedTest?.slug ?? undefined,
        };

  const dir = DIRS[kind];
  await mkdir(dir, { recursive: true });
  const file = path.join(dir, `${doc.slug}.md`);
  await writeFile(file, frontmatter(data) + (doc.body ?? '').trim() + '\n', 'utf8');
  return file;
}

export async function removeEntry(kind: Kind, slug: string) {
  await rm(path.join(DIRS[kind], `${slug}.md`), { force: true });
}

/* --------------------------------- deploying --------------------------------- */

let pending: NodeJS.Timeout | null = null;

/**
 * Debounced: saving three fields in a row should produce one build, not three.
 * Detached so the admin request returns immediately — you don't wait for wrangler.
 */
export function scheduleDeploy() {
  const command = process.env.DEPLOY_COMMAND;
  if (!command) return;

  if (pending) clearTimeout(pending);
  pending = setTimeout(() => {
    pending = null;
    const child = spawn(command, {
      cwd: ASTRO_ROOT,
      shell: true,
      detached: true,
      stdio: 'ignore',
    });
    child.unref();
    console.log(`[zoldkocsi] deploy elindítva: ${command}`);
  }, 10_000);
}
