# Festival Poster Studio

An all-device, 365-day web studio for creating personalized festival greetings, interactive surprise links, and branded business posters for WhatsApp Status, Instagram, and Facebook.

**Live App:** [festival-poster-studio.sancares87.workers.dev](https://festival-poster-studio.sancares87.workers.dev)

## Features

* **Auto-Switching 2027 Calendar:** Automatically detects the current date to display the next upcoming festival countdown, theme colors, and bilingual copy, alongside evergreen categories (Birthdays, Good Morning, Special Offers).
* **Dual Personal & Business Modes:** Switch between personal greeting cards with circular photo frames and branded business posters featuring a saved logo, tagline, phone number, and website footer.
* **Local Brand Profile:** Business details save directly in `localStorage` so shop owners and creators do not need to re-enter contact info for each holiday.
* **Multi-Format HD Export:** Renders 1080x1080 (1:1 Square) and 1080x1920 (9:16 Vertical Status/Reel) PNG posters directly on the device using HTML5 Canvas with zero server rendering cost.
* **Interactive Surprise Links:** Generates lightweight URL-parameter links (`?e=...&n=...&l=...&m=...`) that open with a "Tap to Open" gift reveal screen and one-tap WhatsApp sharing.
* **Monetization Ready:** Built with responsive ad placement slots and a Pro watermark-removal hook for future ad networks and paid tiers.

## Project Structure

* `wrangler.jsonc` : Cloudflare Workers static asset configuration (`./public` with SPA fallback)
* `public/index.html` : Responsive all-device layout, ad slots, and surprise curtain UI
* `public/events.json` : Central 2027 festival calendar and evergreen occasion templates (English & Hindi)
* `public/app.js` : Date engine, countdown timer, brand storage, HTML5 Canvas renderer, and share link generator

## Deployment

Hosted on **Cloudflare Workers (Static Assets)** connected directly to this GitHub repository:

* **Build command:** None (Phase 1 static MVP)
* **Deploy command:** `npx wrangler deploy`
* **Asset directory:** `./public`

Every push to `main` automatically deploys to production.

## Roadmap

1. **Phase 1 (Live):** Zero-build HTML/CSS/JS MVP with 2027 auto-switching calendar, dual modes, HD PNG exports, and viral surprise links.
2. **Phase 2 (Next):** Upgrade to Vite + React + Tailwind CSS PWA with offline support, multiple poster layout styles, regional languages, and client-side animated Status video export.
3. **Phase 3:** Ad network integration, Rewarded unlock flow, cloud-synced Business Profiles, and Android packaging for Google Play.

---

Built by **SynthLabs Studio**.
