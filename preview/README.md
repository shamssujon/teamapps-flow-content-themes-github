# BGF static preview (Netlify)

These HTML files are rendered snapshots of the BGF theme samples, published
to Netlify via the `netlify.toml` in the repository root:

- `index.html` — homepage (`themes/bgf/sample.content.json`)
- `components.html` — component overview (`themes/bgf/sample.components.json`)
- `style-sets.html` — style sets (`themes/bgf/sample.style-sets.json`)

Netlify rebuilds the Tailwind CSS and copies `themes/bgf/assets` on every
deploy, so CSS, JS, font and image changes go live automatically.

Template (`themes/bgf/html`), content JSON or `theme.xml` changes are **not**
picked up automatically, because Netlify cannot run the Java Studio renderer.
Regenerate the snapshots after such changes: start Studio for each sample
(`npm run startBgf`, `npm run startBgfComponents`, `npm run startBgfStyleSets`),
save the rendered page from `http://127.0.0.1:8080/` over the matching file
above, and commit the result together with the change.
