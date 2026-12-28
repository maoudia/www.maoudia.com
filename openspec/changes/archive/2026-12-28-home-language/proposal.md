# Open the home page in the language of the browser

## Why

A French browser got the English home page and had to find the switch.

## What changes

- `/` moves to `/fr/` when the browser prefers French, before the first paint.
- A language chosen with the switch is kept in this browser and comes first.
- Fix: on a page loaded directly, the switch now leads to the same page in the other language.

## Out of scope

Other addresses, a cookie, a change in the Worker.

## Impact

A few hundred bytes of inline script. No request, no storage on our side.
