# Pictures in the feeds, addresses on the home page

## What changes

- RSS items carry their banner (`enclosure`, `media:content`, `content:encoded`), or the banner of the site. JSON Feed carries `image`.
- Each part of the home page has an address: a list under the hero, and titles that are links.
- The MAIDAF badge shows the mark of the brand.

## Out of scope

The full text of articles in the RSS feed.

## Impact

A few hundred bytes on the home page. No request, no storage.
