# Design system

**Idea:** the globe, route and aeroplane in the logo become the site. The home page globe draws the real great-circle route from Bengaluru to each destination in the logo's green swoosh.

## Colour

| Token | Value | Use |
|---|---|---|
| `navy` | #0A2540 | Text, dark sections |
| `deep` | #0A2A55 | Map shading, headings on light blue |
| `blue` | #0565A8 | Buttons and links |
| `leaf` | #B0D55F | The route, highlights. Never small text on white |
| `leafink` | #4F7019 | Green that is readable on white |
| `gold` | #C8A96B | Small accents such as scholarships |
| `sky` | #EAF4FC | Section background |
| `ivory` | #F7F8FA | Quiet section background |

Blue and green come from the logo. See the brand folder for how they were measured.

## Type

- **Marcellus** for headings. Its Roman capitals echo the lettering in the logo.
- **Hanken Grotesk** for everything else.

Both are open-licence fonts served from this site.

## Pieces

Photographs are listed with author, source and licence in `src/content/photos.ts`, which feeds the photo credits page. Add an entry there for every picture shipped with the site.

Classes in `src/app/globals.css`: `h-hero`, `h-page`, `h-section`, `h-sub`, `lead`, `btn` with `btn-primary`, `btn-line`, `btn-sm`, plus `link`, `tag`, `wrap` and `section`. Shared components are in `src/components/ui` and `src/components/site`.

## Motion

- `enter` for the first screen, `reveal` on scroll, `draw` for lines. All are CSS.
- The first large paragraph moves but never fades, so pages show their text early.
- People who ask their device for reduced motion get none of it.
- The rotating globe can be paused, and stops when someone touches it.

## Writing

Plain sentences, sentence case, no exaggeration. Say who does each task. Say when something was last checked. Use "Sampurna Pathshala" in running text and the full legal name in consent and legal text.

## Accessibility

WCAG 2.1 AA is the target: visible focus, labels on every field, errors tied to fields, one `h1` a page, and menus that work by keyboard and without JavaScript.
