import { defineCollection, reference, z, type SchemaContext } from 'astro:content';
import { glob } from 'astro/loaders';

/* ---------------------------------------------------------------------------
   The core architectural decision: a vehicle test is a STRUCTURED ENTITY,
   not prose with numbers buried in it.

   This one choice gives us, from a single source of truth:
     - the §29 measurement components
     - §37 comparison tables
     - filterable / sortable test indexes
     - Review + Vehicle JSON-LD (rich results)
     - eventually a queryable Hungarian EV database

   Retrofitting this out of rich text later is painful, so it lands on day one.
   When Payload replaces the markdown loader, these shapes stay identical.
   --------------------------------------------------------------------------- */

const vehicle = z.object({
  make: z.string(),
  model: z.string(),
  variant: z.string().optional(),
  year: z.number().int(),
  batteryKwh: z.number(),                 // usable capacity
  drivetrain: z.enum(['FWD', 'RWD', 'AWD']),
  powerKw: z.number().int(),
  priceHuf: z.number().int().optional(),
});

/** Everything Zöldkocsi measures itself. `real` values are ours; the rest is claimed. */
const measurements = z.object({
  consumption: z.object({
    real: z.number(),                     // kWh / 100 km — our measurement
    wltp: z.number().optional(),
    unit: z.literal('kWh/100km').default('kWh/100km'),
  }),
  range: z.object({
    real: z.number().int(),               // km — our measurement
    claimed: z.number().int().optional(),
  }),
  charging: z.object({
    tenToEighty: z.number().int(),        // minutes
    peakKw: z.number().int(),
    acKw: z.number().optional(),
  }),
  conditions: z
    .object({
      ambientC: z.number().optional(),
      route: z.string().optional(),       // "M5 autópálya + városi vegyes"
      testedOn: z.coerce.date().optional(),
    })
    .optional(),
});

/** Shared editorial fields. Takes the schema context so heroes go through astro:assets. */
const editorial = ({ image }: SchemaContext) => ({
  title: z.string(),
  lead: z.string(),                        // deck / standfirst
  publishedAt: z.coerce.date(),
  updatedAt: z.coerce.date().optional(),
  author: z.string(),
  readingMinutes: z.number().int(),
  hero: z.object({
    src: image(),                          // build-time AVIF/WebP variants + intrinsic size
    alt: z.string(),
    credit: z.string().optional(),
  }),
  tags: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  draft: z.boolean().default(false),
});

const tests = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tests' }),
  schema: (ctx) =>
    z.object({
      ...editorial(ctx),
      category: z.literal('teszt'),
      vehicle,
      measurements,
      verdict: z.object({
        score: z.number().min(1).max(10).optional(),
        pros: z.array(z.string()),
        cons: z.array(z.string()),
      }),
    }),
});

const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: (ctx) =>
    z.object({
      ...editorial(ctx),
      category: z.enum(['hírek', 'vélemény', 'töltés', 'útmutató']),
      relatedTest: reference('tests').optional(),
    }),
});

export const collections = { tests, articles };
