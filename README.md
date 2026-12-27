# teamapps-flow-content-themes

Theme definitions, templates, and assets for TeamApps Flow content rendering.

This repository contains a reference theme under `themes/default` and a bundled Studio JAR for local previewing while developing themes.

## Prerequisites

- Java 23

## Previewing Themes

Run the bundled Studio JAR against the default theme:

```bash
java -jar teamapps-flow-ssg-1.0-SNAPSHOT-studio.jar --theme-dir themes/default
```

Run Studio with explicit theme selection:

```bash
java -jar teamapps-flow-ssg-1.0-SNAPSHOT-studio.jar --theme-dir themes --theme-id default --host 127.0.0.1 --port 8080
```

Run Studio with JSON content input instead of `SampleContentFactory`:

```bash
java -jar teamapps-flow-ssg-1.0-SNAPSHOT-studio.jar --theme-dir themes/default --content-json themes/default/sample.content.json
```

### Studio CLI Arguments

| Argument         | Default                | Description                                                                         |
|------------------|------------------------|-------------------------------------------------------------------------------------|
| `--host`         | `127.0.0.1`            | Bind address for Undertow.                                                          |
| `--port`         | `8080`                 | HTTP port for Studio.                                                               |
| `--theme-dir`    | `themes/default`       | Theme directory, or directory containing theme subdirectories.                      |
| `--theme-id`     | first discovered theme | Explicit theme selection (recommended when `--theme-dir` contains multiple themes). |
| `--content-json` | sample content factory | JSON file used as page input for preview rendering.                                 |

## Creating a Theme

This section is written for web developers who want to build a new theme from scratch.

### Glossary

- **Theme:** One complete visual/rendering package that tells the renderer how a `PageContent` tree should become HTML, CSS, and assets. In practice, a theme is one directory containing `theme.xml`, `html/`, and `assets/`. See [Required Directory Layout](#required-directory-layout).
- **Theme directory:** The filesystem folder loaded by Studio or `FilesystemThemeLoader`. It is the unit a web developer creates and iterates on while building a theme. See [Required Directory Layout](#required-directory-layout).
- **`theme.xml`:** The declarative contract for the theme. It defines theme metadata, supported components, additional theme attributes/classes, and optional style tokens/style sets. See [theme.xml Structure](#themexml-structure).
- **Theme definition:** The in-memory result of parsing `theme.xml`. You normally edit `theme.xml`, not the Java object, but loader diagnostics and rendering behavior are based on this definition.
- **`PageContent`:** The page-level input model rendered by `page.html`. It provides `pageId`, `path`, `title`, `style`, and `rootNodes`. See [page.html](#pagehtml).
- **Content node:** One piece of page content inside `PageContent.rootNodes` or inside another container node. Nodes are what component fragments render in `components.html`. See [Common Node Fields Available to Components](#common-node-fields-available-to-components).
- **Content type:** The upstream semantic type of a node, for example `SECTION`, `TEXT`, or `IMAGE`. A component declares which content types it supports in `theme.xml`. See [Supported Component Types](#supported-component-types).
- **Component:** A theme-level rendering contract for one or more content types. In practice, it is the combination of a `<component>` entry in `theme.xml` and a matching `cmp_*` fragment in `components.html`. See [Component Definitions in theme.xml](#component-definitions-in-themexml) and [components.html](#componentshtml).
- **Component name:** The normalized theme-local name used for fragment lookup, for example `section` or `three_column_layout`. Fragment names follow `cmp_<componentName>`.
- **Fragment:** One Thymeleaf fragment inside `components.html`, typically `cmp_<componentName>`. Fragments are how actual node rendering is implemented.
- **Page wrapper:** The `html/page.html` template that renders the outer document structure for one page and delegates body rendering to the component fragments. See [page.html](#pagehtml).
- **Component fragment library:** The `html/components.html` file containing `renderNodes(nodes)` and all `cmp_*` fragments. See [components.html](#componentshtml).
- **Content body:** The `CONTENT_BODY` container node representing the main page body region between header and footer. In a theme, it is usually rendered as the outer wrapper for the primary body content.
- **Component variant:** A content attribute used to override normal content-type-based component resolution. The renderer tries `node.attributes["component"]` first, then falls back to the node’s content type. See [What the Renderer Expects](#what-the-renderer-expects).
- **Theme attribute:** An additional attribute declared in `theme.xml` under a component definition and then read from `node.attributes` in the template. These are theme-specific, unlike built-in node metadata such as `style`.
- **Theme class:** An additional CSS class declared in `theme.xml` and accepted from `node.classes`. These are extra semantic classes supplied by content, not the built-in runtime classes `cmp` and `cmp-*`.
- **Style token:** A named design input such as `color-fg-default` or `font-family-base`. Tokens are declared in `theme.xml` and consumed as CSS variables in the theme styles. See [Style Tokens and Style Sets](#style-tokens-and-style-sets).
- **Style token type:** The enum that describes what kind of token is being declared. Allowed values are `COLOR`, `FONT_FAMILY`, and `MEASURE`.
- **Style set:** A named collection of token values, for example `default`. A page or node selects a style set by name, and the renderer exposes it through `data-style-set`. See [Style Tokens and Style Sets](#style-tokens-and-style-sets).
- **Default style set:** The built-in fallback style set name `default`. If no valid page or node style is selected, rendering falls back to this set.
- **Page style:** The style set selected by `page.style`. It becomes the page-level fallback for all nodes that do not explicitly select their own style.
- **Node style:** The style set selected by `node.style`. It overrides the page style for that one rendered component.
- **Light mode:** The `light` token values inside a style set. These are the values currently exposed by the renderer via `tmplUtil.styleTokens(node)` and applied through `data-style-set`.
- **Dark mode:** The optional `dark` token values inside a style set. A theme may declare them in `theme.xml`, but you still need to decide in your CSS/JS how dark mode is activated in the browser.
- **CSS variable contract:** The renderer-level expectation that token values are surfaced as CSS custom properties and consumed by component styles, instead of hardcoded visual values in each component rule.
- **`cssAssets`:** The ordered list of stylesheet URLs discovered under `assets/` and injected into `page.html`.
- **Template utility helpers:** The helper objects exposed to Thymeleaf templates, mainly `tmplUtil`, `linkUtil`, and `assetsUtil`. See [Template Utility Helpers](#template-utility-helpers).
- **Diagnostic:** A structured validation or loading message such as `THM-007` or `CMP-003`. Theme authors mainly see diagnostics when `theme.xml` and template fragments do not match.
- **Asset:** Any static file shipped with the theme, such as CSS, fonts, images, or icons, stored under `assets/`. See [CSS and Assets](#css-and-assets).
- **Studio:** The local preview runtime used to render and inspect a theme in the browser while developing it. See [Previewing a Theme Locally](#previewing-a-theme-locally).
- **Sample content factory:** The built-in in-memory page generator used by Studio when no `--content-json` file is supplied. It gives theme authors a generic preview page without requiring a fixture file.

### Theme Authoring Workflow

1. Create a theme directory with `theme.xml`, `html/page.html`, `html/components.html`, and `assets/`.
2. Define the theme metadata, style tokens/style sets, and component contracts in `theme.xml`.
3. Implement the page wrapper in `html/page.html`.
4. Implement one Thymeleaf fragment per component in `html/components.html`.
5. Add CSS, images, fonts, and other static resources under `assets/`.
6. Run Studio against the theme directory and iterate in the browser.

### Required Directory Layout

```text
themes/<theme-id>/
  theme.xml
  html/
    page.html
    components.html
  assets/
    base.css
    ...
```

Notes:

- `theme.xml` is mandatory.
- `html/` must exist and contain the Thymeleaf templates used for rendering.
- `assets/` must exist even if it initially contains only one CSS file.

### What the Renderer Expects

At render time the engine:

- loads the selected `ThemeDefinition` from `theme.xml`
- inspects `html/*.html` for Thymeleaf fragments and referenced attributes
- validates template fragments against the component definitions in `theme.xml`
- renders `page.html`
- delegates node rendering to fragments in `components.html`

Component resolution is deterministic:

- first try `node.attributes["component"]`
- if no matching component exists, fall back to `node.getContentType().name()`
- if neither matches, the renderer reports `CMP-001`

### page.html

`html/page.html` is the outer page wrapper for one `PageContent` instance.

Its responsibilities are:

- define the outer HTML document structure
- set the document title from `page.title`
- include the theme CSS assets
- set the page-level style set on `.page-root`
- render the ordered root nodes of the page body

The current template variables available in `page.html` are:

- `page`: the current `PageContent`
- `nodes`: alias for `page.rootNodes`
- `cssAssets`: ordered list of theme stylesheet URLs
- `tmplUtil`: helper for component/style resolution
- `linkUtil`: helper for element ids and href generation
- `assetsUtil`: helper for image/audio/video asset URLs

The `page` object exposes:

- `page.pageId`
- `page.path`
- `page.title`
- `page.style`
- `page.rootNodes`

Use [`themes/default/html/page.html`](themes/default/html/page.html) as the reference implementation.

### components.html

`html/components.html` is the shared fragment library for rendering content nodes.

Its responsibilities are:

- provide `renderNodes(nodes)` for ordered child rendering
- provide one `cmp_*` fragment per supported component
- render stable HTML wrappers for each component
- apply shared utility helpers such as resolved class names, ids, links, and style sets

The current template variables available in `components.html` are:

- `tmplUtil`
- `linkUtil`
- `assetsUtil`
- `cssAssets`
- `page`
- `nodes`

Important fragment rules:

- fragment names must follow `cmp_<componentName>`
- the component name is normalized to lowercase
- every component definition in `theme.xml` must have a matching Thymeleaf fragment (`THM-007`)
- if a fragment name maps to a known upstream content type but no matching component is defined in `theme.xml`, the loader reports `THM-004`

Use [`themes/default/html/components.html`](themes/default/html/components.html) as the reference implementation.

### Template Utility Helpers

The following helper methods are currently available in Thymeleaf templates.

`tmplUtil`:

- `pageStyleSet()`: resolves the effective page-level style set with fallback to `default`
- `styleSet(node)`: resolves the effective style set for one content node
- `styleTokens(node)`: returns the resolved light-mode style token map for one content node
- `componentName(node)`: resolves the effective component name, including `component` attribute fallback handling
- `componentTmplName(node)`: resolves the Thymeleaf fragment name for a node, for example `cmp_section`
- `componentClasses(node)`: returns the final CSS class list for a node, including `cmp` and `cmp-*`
- `unsupportedComponentMessage(node)`: returns the fallback message for unsupported nodes
- `debug(obj)`: returns debug output for a node or object

`linkUtil`:

- `href(linkNode)`: resolves the rendered `href` for a `LinkNode`
- `href(anchorNode)`: resolves the rendered `href` for an `AnchorNode`
- `elementId(node)`: returns the stable DOM id for a node, for example `node-42`

`assetsUtil`:

- `imageSrc(node)`: resolves the asset URL for an `ImageNode`
- `videoSrc(node)`: resolves the asset URL for a `VideoNode`
- `audioSrc(node)`: resolves the asset URL for an `AudioNode`
- `mediaSrc(collection, resourceId)`: resolves a generic asset URL from collection/resource values

### Common Node Fields Available to Components

Most components are rendered from upstream `ContentNode` objects. Across components, the following fields matter most:

- `contentNodeId`: used for stable DOM ids via `linkUtil.elementId(node)`
- `style`: selected style-set name for the node
- `classes`: additional CSS classes coming from content
- `attributes`: theme-defined extra attributes

Rules:

- `id` and `style` are built-in metadata and must not be declared again in `theme.xml`
- `cmp` and `cmp-*` are reserved runtime classes and must not be declared as theme classes
- runtime class composition always includes:
  - `cmp`
  - `cmp-<resolvedComponentName>`
  - validated node classes from content

### theme.xml Structure

`theme.xml` is validated against [`theme.xsd`](theme.xsd).

Top-level structure:

```xml
<theme id="default" name="Default Theme" description="...">
  <styles>
    <tokens>...</tokens>
    <sets>...</sets>
  </styles>
  <components>
    <component name="section">...</component>
  </components>
</theme>
```

Required top-level attributes:

- `id`: stable theme id used by the renderer
- `name`: human-readable display name
- `description`: human-readable description

### Component Definitions in theme.xml

Each component definition declares:

- `name`: the component name used for fragment lookup
- one or more `<content>` entries: upstream `FlowableContentType` names supported by the component
- optional `<attributes>`: additional allowed entries from `ContentNode.attributes`
- optional `<classes>`: additional allowed CSS classes from `ContentNode.classes`

Example:

```xml
<component name="link">
  <content>LINK</content>
  <attributes>
    <attribute
        name="target"
        required="false"
        default="_self"
        description="Optional anchor target attribute.">
      <option value="_self"/>
      <option value="_blank"/>
      <option value="_parent"/>
      <option value="_top"/>
    </attribute>
  </attributes>
</component>
```

Validation behavior:

- duplicate component names produce `THM-006`
- missing fragment implementations produce `THM-007`
- declared attributes not referenced by the templates produce `THM-009`
- required component attributes missing in content produce `CMP-003`
- unknown content attributes produce `CMP-010`
- unknown content classes produce `CMP-004`

### Supported Component Types

The shipped default theme currently defines fragments for these upstream content types:

- `CONTENT_HEADER`
- `CONTENT_FOOTER`
- `CONTENT_BODY`
- `SHEET`
- `SLIDE`
- `SEARCH_BAR`
- `MENU`
- `MENU_ITEM`
- `SECTION`
- `TWO_COLUMN_LAYOUT`
- `THREE_COLUMN_LAYOUT`
- `COLUMN_NODE`
- `CARD_LAYOUT`
- `CARD`
- `TAB_LAYOUT`
- `TAB`
- `TIME_LINE_LAYOUT`
- `TIME_LINE_ITEM`
- `ACCORDION_LAYOUT`
- `ACCORDION_ITEM`
- `GRID_LAYOUT`
- `GRID_ITEM`
- `DROPDOWN`
- `DROPDOWN_ITEM`
- `HEADLINE`
- `TABLE`
- `TABLE_ROW`
- `TABLE_CELL`
- `COLLAPSIBLE_SECTION`
- `PARAGRAPH`
- `TEXT`
- `QUOTE`
- `COMMENT`
- `CODE`
- `LIST`
- `LIST_ITEM`
- `LINK`
- `ANCHOR`
- `IMAGE`
- `VIDEO`
- `YOUTUBE_VIDEO`
- `AUDIO`

For a full example, inspect [`themes/default/theme.xml`](themes/default/theme.xml).

The default theme also provides a `container` component variant for `SECTION` nodes. Use `"attributes": {"component": "container"}` on a section node to render it with the container wrapper.

### Style Tokens and Style Sets

Themes can define style tokens and named style sets in `theme.xml`.

Terminology:

- style token: a named design input such as `color-fg-default`
- style set: a named collection of token values such as `default`
- `StyleToken.type` is an enum with these allowed values:
  - `COLOR`
  - `FONT_FAMILY`
  - `MEASURE`

Example:

```xml
<styles>
  <tokens>
    <token name="color-fg-default" type="COLOR"/>
    <token name="color-bg-page" type="COLOR"/>
    <token name="font-family-base" type="FONT_FAMILY"/>
    <token name="space-content-gap" type="MEASURE"/>
  </tokens>
  <sets>
    <set name="default">
      <light>
        <token name="color-fg-default" value="#1f2937"/>
        <token name="color-bg-page" value="#ffffff"/>
        <token name="font-family-base" value="system-ui, sans-serif"/>
        <token name="space-content-gap" value="1.5rem"/>
      </light>
    </set>
  </sets>
</styles>
```

Current behavior:

- `page.style` selects the page-level style set
- `node.style` can override the page style set per component
- if no valid style is selected, rendering falls back to `default`
- `tmplUtil.pageStyleSet()` resolves the effective page style set
- `tmplUtil.styleSet(node)` resolves the effective node style set

### CSS and Assets

All static theme resources live under `assets/`.

Current asset behavior:

- every `.css` file found recursively under `assets/` is added to `cssAssets`
- `page.html` is expected to include `cssAssets` in the document `<head>`
- Studio serves the same directory under `/assets`
- component media helpers resolve URLs under `../assets/...`

Recommended asset layout:

```text
assets/
  base.css
  components/
  fonts/
  images/
```

### CSS Authoring Rules

Theme CSS should be token-driven.

Required rules:

- component CSS should consume CSS variables such as `var(--color-fg-default)`
- do not hardcode component colors directly on normal component selectors
- define concrete token values inside style-set selectors

Recommended pattern:

```css
[data-style-set="default"] {
  --color-fg-default: #1f2937;
  --color-bg-page: #ffffff;
}

.cmp-text {
  color: var(--color-fg-default);
}

.page-root {
  background: var(--color-bg-page);
}
```

Current renderer contract:

- `.page-root` gets `data-style-set="<resolvedPageStyle>"`
- each component root gets `data-style-set="<resolvedNodeStyle>"`

### Minimal Theme Checklist

Before previewing a new theme, verify that you have:

- a valid `theme.xml` with `id`, `name`, and `description`
- an `html/page.html`
- an `html/components.html`
- an `assets/` directory
- at least one CSS file under `assets/`
- one fragment for every component declared in `theme.xml`
- no reserved `id`, `style`, `cmp`, or `cmp-*` declarations in `theme.xml`

### Previewing a Theme Locally

Use the bundled Studio JAR while developing a theme:

```bash
java -jar teamapps-flow-ssg-1.0-SNAPSHOT-studio.jar --theme-dir themes/default
```

Useful preview modes:

- no `--content-json`: Studio uses `SampleContentFactory` and renders a generic in-memory preview page
- with `--content-json`: Studio renders your supplied page fixture instead

Examples:

```bash
java -jar teamapps-flow-ssg-1.0-SNAPSHOT-studio.jar \
  --theme-dir themes/default \
  --content-json themes/default/sample.content.json
```

```bash
java -jar teamapps-flow-ssg-1.0-SNAPSHOT-studio.jar \
  --theme-dir themes \
  --theme-id default
```

### Best Starting Points in This Repository

When creating a new theme, these files are the best references:

- [`themes/default/theme.xml`](themes/default/theme.xml)
- [`themes/default/html/page.html`](themes/default/html/page.html)
- [`themes/default/html/components.html`](themes/default/html/components.html)
- [`themes/default/assets/base.css`](themes/default/assets/base.css)
