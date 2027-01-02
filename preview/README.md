# BGF static preview (Cloudflare Pages)

These HTML files are rendered snapshots of the BGF theme samples, published
to Cloudflare Pages at https://bgf-2026.pages.dev/ on every push to `main`.

- `index.html` — homepage (`themes/bgf/sample.content.json`)
- `components.html` — component overview (`themes/bgf/sample.components.json`)
- `style-sets.html` — style sets (`themes/bgf/sample.style-sets.json`)
- `bruno-groening.html` — Bruno Gröning page (`themes/bgf/sample.bruno-groening.json`); add it to the Cloudflare build command copy list to publish

Cloudflare Pages build settings (dashboard, project `bgf-2026`):

- Production branch: `main`
- Framework preset: None
- Build command:
  `npm run buildCssBgf && rm -rf dist && mkdir -p dist/assets && cp preview/index.html preview/components.html preview/style-sets.html dist/ && cp -r themes/bgf/assets/. dist/assets/ && cp -r themes/default/assets/media dist/assets/media`
- Build output directory: `dist`

The build rebuilds the Tailwind CSS and copies `themes/bgf/assets` on every
deploy, so CSS, JS, font and image changes go live automatically.

Template (`themes/bgf/html`), content JSON or `theme.xml` changes are **not**
picked up automatically, because Cloudflare cannot run the Java Studio
renderer. Regenerate the snapshots after such changes: start Studio for each
sample (`npm run startBgf`, `npm run startBgfComponents`,
`npm run startBgfStyleSets`), save the rendered page from
`http://127.0.0.1:8080/` over the matching file above, and commit the result
together with the change.

History: the preview ran on Netlify until 2026-12-29, when it moved to
Cloudflare Pages because Netlify's free plan charges 15 credits per
production deploy (300 credits/month).
