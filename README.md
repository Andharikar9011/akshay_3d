# Quanta Computers: 3D site

- **Page 1** (`/`), from `quanta-front-page-spec.md`: parts float, assemble into a PC, power on and rotate.
- **Page 2** (`/create`), from `quanta-create-pc-page-spec.md`: pick parts with a 3D preview, check compatibility, watch the chosen PC assemble, get a quote.

Vite + vanilla JS + Three.js.

## Run

    npm install
    npm run dev       # local development
    npm run build     # production files in dist/
    npm run preview   # serve the build

## Where to change things

| What | File |
|---|---|
| Address, phone, email, hours, **WhatsApp number**, social links | `src/config/site.js` |
| **Google Sheet connection** (`apiUrl`), quote validity and "Negotiable" wording | `src/config/site.js` |
| Page 1 builds | `src/data/builds.json` |
| Page 2 categories (required or optional, maximum quantity) | `src/data/categories.json` |
| Page 2 presets | `src/data/presets.json` |
| Sample products and dummy prices (demo mode only) | `src/data/catalogue.demo.json`, `prices.demo.json` |
| Compatibility rules and the power formula | `src/lib/compat.js` |
| Swap a placeholder part for a real GLB | `public/models/parts-manifest.json`, or `model_file` in the sheet |
| Server side (sheet, accounts, quotes) | `apps-script/` (setup steps in its README) |
| Analytics provider | `src/lib/analytics.js` |

Empty values in `site.js` show as "coming soon". Nothing is invented.

## Demo mode

While `apiUrl` is empty: sample catalogue, dummy prices (quotes are labelled as demo), accounts and saved builds
stay in the browser, and passwords are neither checked nor stored.

If real product IDs replace the sample ones, update `presets.json` to match.

## Not built yet

- Page 3 (workstation) and page 4 (`/inventory`, a "coming soon" page). "Complete your workstation" is marked "soon".
- Privacy and Terms text, real Quanta logo (the header uses a text wordmark).
- Real 3D models (all parts are procedural placeholders).
- Slot counts (RAM, PCIe, drive bays) are not part of the compatibility checks.

## Before launch

- Connect the sheet (`apps-script/README.md`) and test sign-up, password reset and a quote on the real deployment.
- Write the privacy policy; the sign-up and quote forms link to it.
- Set the site's full URL in the `og:image` tag in `index.html`; social sites need an absolute address.
- Run Lighthouse and test on a real mid-range Android phone.

## Hosting (GitHub Pages)

Every push to `main` builds and publishes the site (`.github/workflows/deploy.yml`).
One-time setting on GitHub: Settings → Pages → Source → **GitHub Actions**.

In code, wrap site paths such as `/privacy/` in `withBase()` (`src/lib/base.js`), because the site is
served from a folder.
