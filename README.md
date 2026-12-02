# Hey Liz

A one-page animated date invite: drinks at Dora Ristorante, a walk on the Scripps Coastal Meander, and a date picker.

Live: https://hey-liz.vercel.app

- `index.html`: the whole site (inline SVG animations, no build step)
- `api/notify.js`: sends her answer to ntfy (set the `NTFY_TOPIC` env var on Vercel)
- `api/ics.js`: Apple Calendar file, one event per picked date

Deploy: `npx vercel --prod`, then add `NTFY_TOPIC` in the project settings.
