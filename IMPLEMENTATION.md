# Arshak Poosh — implementation

## Start locally

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Set `ADMIN_PASSWORD` to a unique strong password and `ADMIN_SESSION_SECRET` to at least 32 random characters (e.g. `openssl rand -hex 32`). Never commit these values. In Vercel, add both as server-side Environment Variables and redeploy. The admin session is an eight-hour signed HttpOnly cookie. Use a strong password and configure platform-level rate limiting before public production admin use.

## Deployment

Import this GitHub repository in Vercel, select Next.js, use the default install/build settings, and add the environment variables above. No database is required.

The admin maintains a local browser draft; it does not mutate production data. Download `products.json`, review it, replace `data/products.json` in GitHub, and redeploy. Image upload is intentionally reserved for phase two. The typed catalog interface can later be backed by Neon.

## Initial data and assets

- Ten entries; first two have 100 stock each, eight are upcoming with no invented price.
- The supplied original 2048 × 2048 WebP assets are stored byte-for-byte under `public/images/navy/`, `public/images/brown/`, and `public/images/brand/`. Navy has five views (including poster); brown has four. Each gallery offers an original-resolution link. Responsive display images use Next.js Image optimization to preserve mobile performance. Older mockup-derived files are retained for compatibility but no longer used for the two products. The logo on the About page uses the supplied original. The XXL filenames depicted the brown colorway, so those images are grouped under brown. The XL/XXL printed labels are photo samples, not a change to catalog sizing.
- The initial price 380,000 toman follows the supplied home/detail mockups; other mockups show differing figures. Confirm both prices and size availability before launch.
- The store supplied a final XL–4XL pajama chart with length, waist, hips, thigh and rise in centimeters, with 2–3 cm tolerance. These are centralized in `lib/size-guide.ts`. 5XL measurements remain unconfirmed; other categories do not inherit the pajama chart.
- Original design mockups are stored under `public/images/ui/` for reference, distinct from the implemented UI.

## Validation

The original image upload was verified using matching Git blob hashes for all ten assets. The product gallery now points to those originals.

Production build and TypeScript checks pass. Browser smoke tests in Chromium covered all seven routes, mobile 320px/360px and desktop 1440px viewport overflow, catalog category and in-stock filters, SKU/size in SMS payload, gallery navigation, failed/successful admin login, product price editing, JSON download content, and logout. Production dependency audit returned zero known vulnerabilities at test time. Live SMS delivery and Vercel deployment were not tested.

[Actual desktop screenshot](docs/previews/desktop.jpg) · [Home](docs/previews/home.jpg) · [Catalog](docs/previews/catalog.jpg) · [Product detail](docs/previews/detail.jpg) · [Admin](docs/previews/admin.jpg)

The two photographed pajama products use the four sizes in the final supplied reference (XL–4XL). 5XL remains a general catalog size but its measurements and availability for these two colorways are not confirmed. Product copy reflects the supplied material and finish description; no other colorways or reference-store price have been treated as confirmed.

## Model and colorway catalog (2026-12-16)

Product photos now live in `public/images/products/` using
`arshakpoosh-pajama-mNNN-color-key-size-number.ext`. Each catalog entry is a
colorway, with a shared model code used to group cards and link colorways on
the detail page. Each entry has its own unique SKU, gallery, price, total
stock, and optional per-size stock; a null total is unconfirmed, not zero.
The old navy and brown slugs and SKUs remain valid. Their existing prices
and aggregate stock were retained, not distributed across sizes. New
colorways have unconfirmed prices and stock; displayed pajama sizes use the
existing XL–4XL size range and require availability confirmation. The gallery
uses the full-length view (04 for the two multi-view sets, 01 otherwise) and
keeps all uploaded photos. Model/pattern labels are based on the supplied
filename grouping and visual classification, not manufacturer identifiers.

To add a colorway: upload the images, create/edit a catalog entry in admin
with a unique slug and SKU, model code, pattern and color key, then enter
the image paths in order. Download the JSON draft, commit it to
`data/products.json`, and redeploy. No source code change is required.
The admin still uses a local draft, not a live database.
