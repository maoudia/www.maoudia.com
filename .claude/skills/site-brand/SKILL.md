---
name: site-brand
description: The brand page of www.maoudia.com: marks, Symbiose, banners, app icons, formats and ZIP files. Use before you change the studio, a mark, a banner, an icon, a favicon or a download.
---

# Brand page

- `/brand/` has a studio (`BrandStudio.vue`, `app/brand/studio.ts`): scenes, a headline written by the visitor, the look, the official size of each network. The texts, sizes and their sources are in `shared/content/brand.ts`. A banner follows the language of the site.
- Each mark and each face of Symbiose is a `MarkCard`, with the same choices for all: file (SVG only when it is a drawing), width up to 4096, background. The default background is the two colors, never transparent.
- A width is real: a picture is drawn at that size, or comes from a file that large. Never enlarge a small one.
- One click gives every size of an app (`app/brand/app-icons.ts`): iOS, Android, web and Windows, in folders ready to copy, with a README. `zip.ts` and `ico.ts` write the files in the browser, without a dependency.
- The controls follow the material of the site: a button that ignores glass, soft or matte is a bug.
- An icon has the rounded square of its platform. Look at it in 16 pixels and on a phone before you keep it.
- The portrait and Symbiose are the two signs. The photo of Moncef is never redrawn.

## Prove it

`scripts/studio.test.mjs` checks the list of files and what is in the ZIP. `tests/brand-studio.spec.ts` downloads for real. Open one file of each kind yourself.
