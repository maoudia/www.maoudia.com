---
name: site-quality
description: How to prove that a change of www.maoudia.com works, and how to audit the site before it goes live. Use before you say something is done, when a check fails, or when somebody asks for an audit.
---

# Quality of www.maoudia.com

```bash
npm run build
npm test             # pages, links, 360 kB for the first load, rules, agents
npm run typecheck && npm run knip
npm run coverage     # the rules, 100 % of the lines
npm run mutation     # breaks the rules one by one: the floor of 95 only goes up
npm run e2e          # Chrome, a phone, Firefox, WebKit; axe in three materials, day and night
node scripts/lighthouse.mjs
```

- One build at a time, and none while the browser tests or a film run: they read the same folder.
- A test that fails is a defect until the reason is known. Read the page it saw (`error-context.md`) before you change the test. Once, a "slow" button was in fact opening the live site instead of the local one.
- Never lower a budget, a floor or a rule to get a green check. Do not dismiss a security alert: fix it, or explain and ask.
- Then look: 320, 390, 1024 and 1440 pixels, day and night, glass, soft and matte, in both languages.

## Audit before going live

1. **Work not saved**: every change is committed, the checks ran on that commit and not on an older one.
2. **Old addresses**: each address of the sitemap of the live site answers on the new one, with its redirects. Also the feeds.
3. **Confidential**: search the built files for names of teams and products of clients, keys, paths of a machine, `localhost`, `workers.dev`. Read the facts of the assistant.
4. **Links**: no button leads to the live site by its full address. `helloPath` for a page, `helloUrl` only for an agent outside.
5. **Dependencies**: `npm audit`. Say whether an alert reaches the visitor or only the build.
6. **Headers, robots, sitemap, canonical, share pictures, 404, offline page.**
7. **Pictures**: no place or name of a person left in their metadata.
8. **Going back**: who does what, in how long, when the new site fails.

Give the result with what blocks first, then what can wait, then what only a person can do. Say what was not checked.
