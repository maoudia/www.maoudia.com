# www.maoudia.com

Personal site of Moncef AOUDIA: Nuxt 4 (static), Nuxt UI, Nuxt Content, three.js, one Cloudflare Worker (`worker/`, `wrangler.jsonc`).

Before you change a text, a page, a scene or a tool, read `.claude/skills/grow-website/SKILL.md`: the decisions behind the site. `site-design` holds the look, `site-architecture` the code.

```bash
npm run dev          # while you edit
npm run build && npm test && npm run typecheck && npm run knip
npm run e2e          # needs a build
```

- Work on a branch, with Conventional Commits. A person merges.
- This repository is public. Never write the name of a client's team or internal product, an email other than `site.email`, or a phone number: not in the site, a commit, a test or a pull request.
