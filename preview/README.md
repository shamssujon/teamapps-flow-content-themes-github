# BGF static preview (Cloudflare Pages)

These HTML files are rendered snapshots of the BGF site pages, published
to Cloudflare Pages at https://bgf-2026.pages.dev/ on every push to `main`.
Snapshot paths mirror the site routes, so nested pages live in folders.

- `index.html` — homepage (`themes/bgf/content/home.json`)
- `components.html` — component overview (`themes/bgf/sample.components.json`)
- `style-sets.html` — style sets (`themes/bgf/sample.style-sets.json`)
- `bruno-groening.html` — Bruno Gröning page (`themes/bgf/content/bruno-groening.json`)
- `bruno-groening/biografie.html` — Biografie page (`themes/bgf/content/bruno-groening-biografie.json`)
- `bruno-groening/biografie/kindheit-und-jugend.html` — Kindheit und Jugend (`themes/bgf/content/bruno-groening-biografie-kindheit-und-jugend.json`)

Cloudflare Pages build settings (dashboard, project `bgf-2026`):

- Production branch: `main`
- Framework preset: None
- Build command:
  `npm run buildCssBgf && rm -rf dist && mkdir -p dist/assets && cp -r preview/. dist/ && rm -f dist/README.md && cp -r themes/bgf/assets/. dist/assets/ && cp -r themes/default/assets/media dist/assets/media`
- Build output directory: `dist`

The build copies the whole `preview/` tree, so a new page snapshot publishes
automatically with no dashboard change. It also rebuilds the Tailwind CSS
and copies `themes/bgf/assets` on every deploy, so CSS, JS, font and image
changes go live automatically.

Template (`themes/bgf/html`), content JSON or `theme.xml` changes are **not**
picked up automatically, because Cloudflare cannot run the Java Studio
renderer. Regenerate the snapshots after such changes: start Studio
(`npm run startBgf` for site pages, `npm run startBgfComponents` and
`npm run startBgfStyleSets` for the two references), save each rendered page
from `http://127.0.0.1:8080/<route>` over the matching file above, and
commit the result together with the change.

History: the preview ran on Netlify until 2026-12-29, when it moved to
Cloudflare Pages because Netlify's free plan charges 15 credits per
production deploy (300 credits/month).
