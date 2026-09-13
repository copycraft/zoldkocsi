# Zoldkocsi — Visual Theme & Design System

> **Design direction:** Dark editorial automotive magazine  
> **Primary identity:** Deep navy / graphite + restrained lime  
> **Typography:** Space Grotesk + Inter  
> **Tone:** Technical, confident, editorial, modern, slightly raw  
> **Reference feeling:** Modern Hungarian automotive publication, not an EV startup and not an environmental NGO.

---

# 1. Design Philosophy

Zoldkocsi is an automotive publication focused primarily on electric vehicles, real-world testing, charging, consumption, range, ownership and the Hungarian automotive scene.

The visual identity must communicate:

- automotive journalism
- technical credibility
- real-world testing
- independence
- modern technology
- Hungarian editorial character
- confidence without corporate polish

The site must **not** look like:

- an environmental NGO
- a green-energy startup
- an EV charging company
- a generic SaaS product
- a cryptocurrency website
- a futuristic cyberpunk interface
- a luxury car manufacturer's marketing site
- a generic WordPress blog

The word **ZOLDKOCSI** already communicates the "green" concept.

Therefore, the design does not need to visually scream green.

Instead:

> **The brand is green. The publication is dark, technical and automotive.**

The green/lime accent should be used sparingly and intentionally.

---

# 2. Core Visual Concept

The primary visual direction is:

```text
              ZOLDKOCSI

        DARK NAVY / GRAPHITE
                  +
            MUTED LIME
                  +
        OFF-WHITE TYPOGRAPHY
                  +
       SMALL AMOUNTS OF BLUE
```

The visual hierarchy should feel like an editorial publication.

Large headlines.

Large photography.

Dense but organized navigation.

Strong article metadata.

Small labels.

Thin borders.

Subtle separators.

No excessive rounded cards.

No giant centered marketing hero.

No decorative gradients.

---

# 3. Brand Personality

The design should feel:

### Confident

The site should not constantly explain itself.

Use direct language.

Bad:

> "Discover the future of sustainable mobility with our innovative EV testing platform."

Good:

> "Nem azt mondjuk, hogy jó. Megmérjük."

---

### Technical

Numbers and measurable information should be visually important.

Examples:

```text
18.4 kWh / 100 km
438 km
10–80%
34 min
150 kW
```

Technical data should feel like part of the editorial identity.

---

### Editorial

Content is the product.

The interface should support:

- articles
- tests
- news
- comparisons
- opinions
- charging information
- real-world measurements

The UI must never overpower the content.

---

### Slightly raw

The site can have some personality.

It does not need to be perfectly sterile.

Small asymmetries, strong typography, compact metadata and subtle borders are welcome.

---

# 4. Color System

## 4.1 Primary background

```css
--color-bg: #0B1115;
```

Deep blue-black.

This is the primary page background.

Use it for:

- body background
- main navigation
- article pages
- large editorial sections

It should feel darker than navy but clearly cooler than pure black.

Do not use `#000000` as the primary background.

---

# 4.2 Surface

```css
--color-surface: #121A20;
```

Used for:

- article cards
- navigation panels
- dropdowns
- secondary sections
- content containers

It should be visibly different from the background, but only subtly.

---

# 4.3 Surface 2

```css
--color-surface-2: #19232A;
```

Used for:

- hovered cards
- active navigation
- metadata areas
- statistics panels
- image overlays
- elevated components

---

# 4.4 Primary text

```css
--color-text: #F0F2F1;
```

Warm-ish off-white.

Do not use pure white everywhere.

Primary text includes:

- article headlines
- navigation
- important numbers
- section titles
- buttons

---

# 4.5 Secondary text

```css
--color-secondary: #9BA7AC;
```

Used for:

- article descriptions
- metadata
- navigation subtitles
- timestamps
- supporting information

---

# 4.6 Muted text

```css
--color-muted: #657278;
```

Used for:

- tertiary metadata
- inactive states
- small labels
- timestamps
- less important information

Do not use muted text for essential information.

---

# 4.7 Primary accent

```css
--color-lime: #B8D94E;
```

This is the Zoldkocsi brand accent.

Use it for:

- logo
- active category
- important labels
- CTA buttons
- links on hover
- selected navigation
- important numbers
- small decorative rules

Do not use it for:

- entire backgrounds
- large gradients
- every button
- every heading
- every icon
- every card

The lime color should remain special because it is used sparingly.

---

# 4.8 Dark lime

```css
--color-lime-dark: #8FAF32;
```

Used for:

- pressed states
- darker accents
- subtle backgrounds
- borders when necessary

---

# 4.9 Secondary blue

```css
--color-blue: #4E7185;
```

The blue exists to add an automotive/technical feeling.

It is intentionally muted.

It should never compete with the lime.

Use it for:

- secondary links
- technical metadata
- subtle section labels
- informational indicators
- charts
- supporting UI

---

# 4.10 Borders

```css
--color-border: #28343A;
--color-border-light: #33424A;
```

Borders should be subtle.

Prefer:

```css
border: 1px solid #28343A;
```

instead of strong white/gray borders.

---

# 4.11 Complete token set

```css
:root {
  --bg: #0B1115;

  --surface: #121A20;
  --surface-2: #19232A;

  --text: #F0F2F1;
  --secondary: #9BA7AC;
  --muted: #657278;

  --lime: #B8D94E;
  --lime-dark: #8FAF32;

  --blue: #4E7185;

  --border: #28343A;
  --border-light: #33424A;
}
```

---

# 5. Color Usage Ratio

Approximate visual ratio:

```text
████████████████████████████████████████  Dark navy / graphite
██████████                                Off-white / gray
██                                        Lime
█                                         Blue
```

Approximately:

- 75–85% dark surfaces
- 10–20% neutral typography
- 3–5% lime
- 1–3% blue

The lime must never become the dominant color.

---

# 6. Typography

## 6.1 Primary display font

Use:

```text
Space Grotesk
```

Recommended weights:

```text
500
600
700
```

Space Grotesk is the preferred display font because it provides:

- modern geometry
- editorial character
- technical feeling
- good readability
- strong Hungarian text rendering
- enough personality without becoming gimmicky

---

# 6.2 Body font

Use:

```text
Inter
```

Recommended weights:

```text
400
500
600
700
```

Inter should handle:

- body copy
- navigation
- metadata
- buttons
- labels
- UI elements

---

# 6.3 Logo font

The default logo font should be:

```text
Space Grotesk
700
```

Optional experimental alternatives:

```text
Orbitron
Unbounded
```

However, Orbitron and Unbounded should not be used for the whole interface.

They make the design feel too much like:

- EV technology
- futuristic startup
- gaming
- cyberpunk

They may be used for experimental branding only.

---

# 7. Hungarian Typography

Hungarian characters are mandatory.

The following characters must render correctly:

```text
á é í ó ö ő ú ü ű
Á É Í Ó Ö Ő Ú Ü Ű
```

Always test with:

```text
Őrült űrhajós
```

and:

```text
Tényleg ennyit fogyaszt az elektromos autó?
```

No fallback font should visually break the typography.

---

# 8. Type Scale

## Display

```text
48–64px
font-weight: 600
line-height: 1.05–1.10
letter-spacing: -0.035em
```

Used for:

- homepage hero
- major article headlines

---

## H1

```text
40–52px
font-weight: 600
line-height: 1.10
letter-spacing: -0.03em
```

---

## H2

```text
28–36px
font-weight: 600
line-height: 1.15
letter-spacing: -0.02em
```

---

## H3

```text
20–25px
font-weight: 600
line-height: 1.25
```

---

## Body

```text
15–17px
font-weight: 400
line-height: 1.65
```

---

## Small

```text
12–13px
font-weight: 500
line-height: 1.4
```

---

## Metadata

```text
10–12px
font-weight: 600
letter-spacing: 0.04–0.08em
text-transform: uppercase;
```

---

# 9. Editorial Typography Rules

Headlines should generally be sentence case.

Avoid:

```text
AZ ÚJ TESLA MODEL 3 MINDENT MEGVÁLTOZTAT
```

Prefer:

```text
Az új Tesla Model 3 tényleg mindent megváltoztat?
```

Uppercase should primarily be used for:

- categories
- labels
- metadata
- small navigation elements

---

# 10. Layout Philosophy

The site should feel like an automotive publication rather than a landing page.

Prefer:

```text
┌──────────────────────────────────────┐
│ LOGO        NAVIGATION               │
├──────────────────────────────────────┤
│                                      │
│ CATEGORY                             │
│                                      │
│ Large editorial headline             │
│                                      │
│ Description                          │
│                                      │
│ CTA / metadata                       │
│                                      │
├──────────────────────────────────────┤
│ ARTICLES / CONTENT                   │
└──────────────────────────────────────┘
```

Avoid:

```text
          ┌───────────────┐
          │  SaaS CARD    │
          │               │
          │  BIG GRADIENT │
          │               │
          │    BUTTON     │
          └───────────────┘
```

---

# 11. Container

Recommended maximum width:

```css
max-width: 1200px;
```

For article reading:

```css
max-width: 760px;
```

For wide editorial grids:

```css
max-width: 1400px;
```

The site should have generous horizontal margins on desktop.

---

# 12. Spacing System

Use a consistent spacing scale:

```text
4px
8px
12px
16px
20px
24px
32px
40px
48px
64px
80px
96px
```

Primary spacing should generally use:

```text
8 / 16 / 24 / 32 / 48 / 64
```

Avoid arbitrary spacing values unless necessary.

---

# 13. Border Radius

The design should be relatively sharp.

Recommended:

```css
--radius-sm: 3px;
--radius-md: 5px;
--radius-lg: 7px;
```

Large rounded cards should be avoided.

Do not use:

```css
border-radius: 24px;
border-radius: 32px;
```

for normal content cards.

The site should feel like an editorial publication, not a mobile banking app.

---

# 14. Shadows

Shadows should be extremely subtle.

Prefer borders over shadows.

Allowed:

```css
box-shadow:
  0 12px 40px rgba(0, 0, 0, 0.18);
```

Only for:

- dropdowns
- modal dialogs
- floating elements

Normal cards should usually have:

```css
border: 1px solid var(--border);
```

and no shadow.

---

# 15. Navigation

The main navigation should be dark and compact.

Example:

```text
ZOLDKOCSI

Tesztek
Hírek
Vélemény
Töltés
Autók
Technika
```

Logo:

```text
ZOLDKOCSI
```

Color:

```text
#B8D94E
```

Navigation:

```text
#9BA7AC
```

Hover:

```text
#F0F2F1
```

Active:

```text
#B8D94E
```

---

# 16. Navigation Behavior

Desktop:

- horizontal navigation
- compact
- no huge header
- no giant whitespace

Mobile:

- logo
- menu button
- optional search button

The navigation should remain visible and useful without taking up a large percentage of the screen.

---

# 17. Hero

The hero is editorial, not marketing-oriented.

Preferred structure:

```text
CATEGORY

Large headline

Supporting description

[ Legújabb teszt → ]    Összes teszt

Topics / tags

Featured article
```

Example:

```text
ELEKTROMOS AUTÓK

Nem azt mondjuk, hogy jó.
Megmérjük.

Fogyasztás, töltési idő, valós hatótáv...
nem a gyári adatlapot olvassuk fel.

[ Legújabb teszt → ]

Tesla Model 3
BYD Seal
Hatótáv
Töltés
```

---

# 18. Hero Background

Default:

```css
background: #0B1115;
```

Optional subtle technical texture:

```css
background-image:
  linear-gradient(
    rgba(255,255,255,0.018) 1px,
    transparent 1px
  ),
  linear-gradient(
    90deg,
    rgba(255,255,255,0.018) 1px,
    transparent 1px
  );
```

Grid size:

```text
40px × 40px
```

This must remain extremely subtle.

---

# 19. Images

Photography is one of the most important parts of the Zoldkocsi identity.

Images should feel:

- real
- automotive
- documentary
- slightly dramatic
- editorial

Avoid:

- generic stock photos
- obvious AI-looking cars
- overly polished manufacturer marketing images
- excessive image filters

Prefer real cars in:

- roads
- charging stations
- garages
- parking lots
- Hungarian environments
- real-world driving situations

---

# 20. Image Treatment

Images may use:

```css
object-fit: cover;
```

Avoid heavy color grading.

A very subtle dark overlay may be used for text readability.

Example:

```css
background:
  linear-gradient(
    to bottom,
    transparent 40%,
    rgba(11,17,21,0.9)
  );
```

Do not use giant gradient overlays across the entire site.

---

# 21. Article Cards

Article cards should be compact and editorial.

Example:

```text
┌───────────────────────────────┐
│                               │
│          IMAGE                │
│                               │
├───────────────────────────────┤
│ TESZT                         │
│                               │
│ Ennyit fogyasztott valójában  │
│ az új elektromos modell       │
│                               │
│ 2026. 09. 12. · 8 perc        │
└───────────────────────────────┘
```

Card background:

```text
#121A20
```

Border:

```text
#28343A
```

---

# 22. Article Card Hover

Hover should be subtle.

Possible effects:

```text
border → lighter
image → slightly brighter
title → slightly lighter
category → lime
```

Avoid:

- cards flying upward
- giant scaling
- glowing borders
- neon effects

Maximum image scale:

```css
transform: scale(1.02);
```

---

# 23. Categories

Primary categories could include:

```text
TESZTEK
HÍREK
VÉLEMÉNY
TÖLTÉS
TECHNIKA
HASZNÁLAT
ÖSSZEHASONLÍTÓ
```

Category labels:

```css
font-size: 10px;
font-weight: 700;
letter-spacing: 0.08em;
text-transform: uppercase;
```

Primary category color:

```text
#B8D94E
```

---

# 24. Tags

Tags should be understated.

Example:

```text
Tesla Model 3
BYD Seal
Töltés
Hatótáv
Fogyasztás
```

Style:

```text
background: transparent
border: 1px solid #33424A
color: #AEBBC1
border-radius: 3px
```

Do not turn tags into colorful pills.

---

# 25. Buttons

Primary button:

```text
background: #B8D94E
color: #11160C
border: 1px solid #B8D94E
border-radius: 4px
```

Typography:

```text
12–13px
600–700
```

Example:

```text
Legújabb teszt →
```

---

# 26. Secondary Button

Use:

```text
background: transparent
border: 1px solid #33424A
color: #9BA7AC
```

Hover:

```text
border: #657278
color: #F0F2F1
```

---

# 27. Links

Normal:

```text
#9BA7AC
```

Hover:

```text
#B8D94E
```

Do not underline every link.

Article links can use a subtle underline where necessary.

---

# 28. Data / Measurements

Measurements are an important brand feature.

Example:

```text
VALÓS FOGYASZTÁS

18.4
kWh / 100 km
```

or:

```text
HATÓTÁV

438 km

VALÓS TÖLTÉS

34 perc
10–80%
```

Large numbers:

```text
Space Grotesk
600–700
```

Units:

```text
Inter
400–600
```

Numbers may use the lime accent.

---

# 29. Test Result Component

Example:

```text
┌──────────────────────────────────┐
│ VALÓS MÉRÉS                      │
│                                  │
│ 18.4 kWh / 100 km                │
│                                  │
│ 438 km                           │
│ valós hatótáv                    │
│                                  │
│ 34 perc                          │
│ 10 → 80%                         │
└──────────────────────────────────┘
```

Use:

```text
background: #121A20
border: #28343A
```

Important value:

```text
#B8D94E
```

---

# 30. Article Page

Article pages should prioritize reading.

Structure:

```text
CATEGORY

Article headline

Lead / introduction

Author · Date · Reading time

Hero image

Article body

Measurements

Images

Related articles
```

The headline should be large.

The body should be narrow.

---

# 31. Article Reading Width

Recommended:

```css
max-width: 760px;
```

Body text:

```text
16–18px
line-height: 1.7
```

Paragraph spacing:

```text
24–32px
```

---

# 32. Article Headline

Desktop:

```text
48–60px
```

Mobile:

```text
32–40px
```

Use:

```text
Space Grotesk 600
```

Avoid excessive font weight.

---

# 33. Article Metadata

Example:

```text
2026. 09. 12. · 8 perc · Kovács Péter
```

Color:

```text
#657278
```

Important category:

```text
#B8D94E
```

---

# 34. Article Body

Body copy should be highly readable.

Color:

```text
#D8DEDF
```

Not pure white.

Links:

```text
#B8D94E
```

Strong text:

```text
#F0F2F1
```

---

# 35. Quotes

Editorial quote style:

```text
"Nem a hatótáv a probléma.
Hanem az, hogy mennyire tudod megjósolni."
```

Use:

- larger text
- lime vertical border
- no giant quotation mark decoration

Example:

```css
border-left: 3px solid var(--lime);
padding-left: 20px;
```

---

# 36. Tables

Technical tables are allowed and encouraged.

Example:

| Adat | Érték |
|---|---:|
| Akkumulátor | 77 kWh |
| Fogyasztás | 18.4 kWh/100 km |
| Valós hatótáv | 438 km |
| DC töltés | 150 kW |

Table background:

```text
#121A20
```

Borders:

```text
#28343A
```

Important values:

```text
#F0F2F1
```

Optional highlight:

```text
#B8D94E
```

---

# 37. Comparison Tables

Comparison tables should feel technical rather than SaaS-like.

Avoid colorful columns.

Use:

```text
Model
Price
Battery
Consumption
Range
Charging
```

The selected/recommended vehicle can receive a thin lime indicator.

---

# 38. Search

Search should be simple.

Placeholder:

```text
Keresés a Zoldkocsin...
```

Background:

```text
#121A20
```

Border:

```text
#28343A
```

Focus border:

```text
#B8D94E
```

Do not use glowing neon focus effects.

---

# 39. Forms

Inputs:

```text
background: #121A20
border: 1px solid #28343A
color: #F0F2F1
border-radius: 4px
```

Focus:

```text
border-color: #B8D94E;
```

Placeholder:

```text
#657278
```

---

# 40. Status Colors

The lime is the primary brand color, but semantic status colors should remain distinct.

Success:

```text
#72A85A
```

Warning:

```text
#C49A4A
```

Error:

```text
#C65B5B
```

Info:

```text
#5F8FA8
```

Do not recolor the entire UI based on status.

---

# 41. Icons

Icons should be:

- simple
- line-based
- compact
- functional

Preferred visual weight:

```text
1.5–2px
```

Avoid:

- huge colorful icons
- emoji as UI icons
- glossy 3D icons
- neon icons

---

# 42. Dividers

Use thin dividers heavily.

```css
border-color: #28343A;
```

Dividers are an important part of the editorial aesthetic.

They help create the feeling of a newspaper/magazine layout without making the interface old-fashioned.

---

# 43. Grid

Desktop article grid:

```text
┌───────────────┬───────────┐
│               │           │
│   FEATURE     │  ARTICLE  │
│               │           │
├───────────────┼───────────┤
│ ARTICLE       │ ARTICLE   │
└───────────────┴───────────┘
```

Possible proportions:

```text
60 / 40
```

or:

```text
2 / 1
```

Do not make every card the same size.

Editorial hierarchy matters.

---

# 44. Featured Article

The featured article should be visually dominant.

It may contain:

- large image
- category
- large headline
- short description
- metadata

The featured article can use a larger image than all secondary cards.

---

# 45. Homepage Content Hierarchy

Recommended homepage structure:

```text
NAVIGATION

FEATURED STORY

Latest tests
    ├── Test
    ├── Test
    └── Test

Latest news
    ├── News
    ├── News
    └── News

Measurements / data

Charging

Opinion

More articles

FOOTER
```

---

# 46. Homepage Hero Example

```text
ELEKTROMOS AUTÓK

Nem azt mondjuk, hogy jó.
Megmérjük.

Fogyasztás, töltési idő, valós hatótáv és
használati tapasztalat. Nem a gyári adatlapot
olvassuk fel.

[ Legújabb teszt → ]   Összes teszt

Tesla Model 3
BYD Seal
Hatótáv
Töltés
Fogyasztás
```

---

# 47. Editorial Labels

Labels should be compact.

Examples:

```text
FRISS TESZT
HÍREK
VÉLEMÉNY
VALÓS MÉRÉS
TÖLTÉS
ÖSSZEHASONLÍTÓ
```

Typography:

```text
10px
700
0.08em letter-spacing
uppercase
```

Color:

```text
#B8D94E
```

---

# 48. Footer

Footer should be simple.

Example:

```text
ZOLDKOCSI

Elektromos autók.
Valós adatok.
Magyar utak.

Tesztek
Hírek
Vélemény
Töltés
Technika

© 2026 Zoldkocsi
```

Do not make the footer enormous.

---

# 49. Footer Visual Style

Background:

```text
#080D10
```

Border top:

```text
#28343A
```

Logo:

```text
#B8D94E
```

Text:

```text
#657278
```

---

# 50. Responsive Design

## Desktop

```text
≥ 1200px
```

Use:

- large editorial grids
- large images
- horizontal navigation
- 2–4 column content sections

---

## Tablet

```text
768–1199px
```

Use:

- reduced spacing
- 2-column grids
- compact navigation

---

## Mobile

```text
< 768px
```

Use:

- single-column content
- large readable headlines
- compact header
- full-width images
- horizontally scrollable category navigation if necessary

---

# 51. Mobile Navigation

Mobile header:

```text
ZOLDKOCSI                       ☰
```

Do not attempt to fit every category into one line.

The menu should provide access to:

```text
Tesztek
Hírek
Vélemény
Töltés
Technika
Autók
```

---

# 52. Mobile Cards

Cards should become almost edge-to-edge.

Avoid excessive nested cards.

Prefer:

```text
IMAGE

CATEGORY

HEADLINE

DATE
```

rather than:

```text
┌───────────────────────┐
│ ┌───────────────────┐ │
│ │      IMAGE        │ │
│ └───────────────────┘ │
│ ┌───────────────────┐ │
│ │      CONTENT      │ │
│ └───────────────────┘ │
└───────────────────────┘
```

---

# 53. Motion

Motion should be subtle.

Recommended duration:

```text
120–200ms
```

Use easing:

```text
ease
```

Good animation:

```text
border-color
color
opacity
image scale 1.02
```

Avoid:

- page-wide parallax
- bouncing buttons
- excessive entrance animations
- floating cards
- neon pulsing

---

# 54. Hover Philosophy

Hover should communicate interaction, not decoration.

Example:

```text
Normal:
gray title

Hover:
white title
lime category
slightly brighter image
```

That's enough.

---

# 55. Gradients

Gradients are **not a core part of the Zoldkocsi identity**.

Avoid:

```css
linear-gradient(#00ff00, #00ffff);
```

Avoid:

- neon gradients
- purple/blue startup gradients
- giant hero gradients

A subtle image readability gradient is allowed.

---

# 56. Glow

Avoid glow effects.

Do not use:

```css
box-shadow: 0 0 30px #B8D94E;
```

The lime should look like ink/paint/highlight, not neon light.

---

# 57. Glassmorphism

Do not use glassmorphism.

Avoid:

```css
backdrop-filter: blur(...);
background: rgba(...);
```

for normal UI.

Zoldkocsi is an editorial publication.

It should feel physical and structured rather than futuristic.

---

# 58. Cards

Cards should not all have:

```text
rounded corners
shadow
gradient
icon
centered content
```

That is explicitly against the visual direction.

Instead use:

```text
image
────────────────────
category
headline
metadata
```

with thin borders and strong typography.

---

# 59. Empty States

Empty states should remain editorial.

Example:

```text
NINCS TALÁLAT

Erre a keresésre még nem találtunk cikket.

Próbálj meg másik kifejezést.
```

Avoid giant illustrations.

---

# 60. Error States

Example:

```text
VALAMI NEM STIMMEL

A cikket most nem sikerült betölteni.

[ Újrapróbálás ]
```

Simple.

No giant error icon.

---

# 61. Loading States

Use skeletons only where useful.

Skeleton:

```text
#19232A
```

Avoid flashy loading animations.

A subtle shimmer is acceptable, but not required.

---

# 62. Accessibility

Contrast must remain high.

Important:

- text must remain readable against navy
- lime text should not be used on light backgrounds
- focus states must be visible
- buttons must have clear states
- images must have alt text
- keyboard navigation must work

Never rely on color alone to communicate meaning.

---

# 63. Focus State

Keyboard focus:

```css
outline: 2px solid #B8D94E;
outline-offset: 3px;
```

Do not remove focus indicators.

---

# 64. Design Tokens — CSS

Recommended base:

```css
:root {
  /* Colors */
  --bg: #0B1115;
  --surface: #121A20;
  --surface-2: #19232A;

  --text: #F0F2F1;
  --secondary: #9BA7AC;
  --muted: #657278;

  --lime: #B8D94E;
  --lime-dark: #8FAF32;

  --blue: #4E7185;

  --border: #28343A;
  --border-light: #33424A;

  --success: #72A85A;
  --warning: #C49A4A;
  --error: #C65B5B;
  --info: #5F8FA8;

  /* Typography */
  --font-display: "Space Grotesk", sans-serif;
  --font-body: "Inter", sans-serif;

  /* Radius */
  --radius-sm: 3px;
  --radius-md: 5px;
  --radius-lg: 7px;

  /* Layout */
  --content-width: 1200px;
  --reading-width: 760px;

  /* Motion */
  --transition-fast: 120ms ease;
  --transition-normal: 180ms ease;
}
```

---

# 65. Tailwind Mapping

If using Tailwind, define equivalent theme tokens.

Example conceptual mapping:

```text
bg-background      → #0B1115
bg-surface         → #121A20
bg-surface-2       → #19232A

text-primary       → #F0F2F1
text-secondary     → #9BA7AC
text-muted         → #657278

text-lime          → #B8D94E
bg-lime            → #B8D94E

border-default     → #28343A
border-light       → #33424A

text-blue          → #4E7185
```

Components should consume semantic tokens rather than hardcoded colors.

---

# 66. Component Principles

Every reusable component should follow the same visual language.

Core components:

```text
Header
Navigation
CategoryLabel
ArticleCard
FeaturedArticle
ArticleMeta
Tag
Button
SearchInput
DataStat
MeasurementCard
ComparisonTable
Quote
ImageGallery
Footer
```

---

# 67. Component Rule

Do not create a unique visual language for every component.

For example, do not make:

```text
ArticleCard = rounded
TestCard = glass
NewsCard = gradient
OpinionCard = huge shadow
ChargingCard = neon
```

Everything should feel like it belongs to the same publication.

---

# 68. Photography + Typography Relationship

Photography should provide emotional impact.

Typography provides structure.

Example:

```text
        [ LARGE CAR PHOTO ]

        TESZT

        Ezért nem mindegy,
        hogyan töltöd az autót.

        2026. 09. 12.
```

Do not place huge amounts of UI on top of images.

---

# 69. Brand Accent Rule

When deciding whether to use lime, ask:

> "Would this element still work without the lime?"

If yes, consider leaving it neutral.

Lime should primarily indicate:

- brand
- active
- important
- action
- measured result

This keeps it meaningful.

---

# 70. Visual Do / Don't

## DO

- dark navy
- graphite surfaces
- lime accents
- strong typography
- real car photography
- technical measurements
- editorial grids
- thin borders
- compact metadata
- large headlines
- asymmetric content hierarchy

## DON'T

- giant green backgrounds
- eco leaf illustrations
- excessive rounded cards
- purple gradients
- glassmorphism
- neon glow
- generic SaaS UI
- centered everything
- excessive whitespace
- cartoon illustrations
- stock environmental imagery

---

# 71. Overall Visual Target

The finished site should feel approximately like this:

```text
┌────────────────────────────────────────────────────┐
│                                                    │
│ ZOLDKOCSI      TESZTEK  HÍREK  VÉLEMÉNY  TÖLTÉS   │
│                                                    │
├────────────────────────────────────────────────────┤
│                                                    │
│ ELEKTROMOS AUTÓK                                  │
│                                                    │
│ Nem azt mondjuk,                                  │
│ hogy jó.                                          │
│ Megmérjük.                                        │
│                                                    │
│ Fogyasztás, töltési idő, valós hatótáv...         │
│                                                    │
│ [ LEGÚJABB TESZT → ]                              │
│                                                    │
├────────────────────────────────────────────────────┤
│                                                    │
│  ┌──────────────────────┐ ┌───────────────────┐   │
│  │                      │ │                   │   │
│  │     LARGE PHOTO      │ │      PHOTO        │   │
│  │                      │ │                   │   │
│  ├──────────────────────┤ ├───────────────────┤   │
│  │ TESZT                │ │ HÍREK             │   │
│  │                      │ │                   │   │
│  │ Headline             │ │ Headline          │   │
│  │                      │ │                   │   │
│  │ Date · 8 perc        │ │ Date              │   │
│  └──────────────────────┘ └───────────────────┘   │
│                                                    │
├────────────────────────────────────────────────────┤
│                                                    │
│ VALÓS MÉRÉSEK                                     │
│                                                    │
│ 18.4 kWh/100 km     438 km       34 min           │
│                                                    │
└────────────────────────────────────────────────────┘
```

---

# 72. Final Direction

The most important rule:

> **Zoldkocsi should look like an automotive publication that happens to focus heavily on electric cars, not like an electric-car company that happens to publish articles.**

The dark navy establishes the publication identity.

The lime establishes the Zoldkocsi brand.

The typography establishes modernity.

The photography establishes the automotive identity.

The measurements establish credibility.

The editorial layout establishes the publication character.

Everything else should stay out of the way.

---

# 73. One-Sentence Design Brief

> **A dark, modern Hungarian automotive magazine with deep navy surfaces, restrained lime branding, strong Space Grotesk headlines, real automotive photography, technical measurements and an editorial layout — serious enough to feel credible, but distinctive enough to immediately feel like Zoldkocsi.**