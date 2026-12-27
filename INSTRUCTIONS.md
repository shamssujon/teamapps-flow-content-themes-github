# INSTRUCTIONS

## Collaboration

- After completion of each step (see below) let's have a meeting or at least verify if the result is satisfying.
- Make small and regular commits and push every days changes.

## Requirements

- two themes are required: "default" and "bgf"
- "default" theme with two style sets ("clean" and "colored") including bright and dark mode, and style tokens (CSS variables) for the font family, the corner radius and multiple colors (primary, secondary, background, etc.)
- "bgf" theme with only color style tokens, multiple style sets, no dark mode
- all style tokens and style sets must be published in the theme.xml
- theme-specific attributes and classes must also be published in the theme.xml
- all colors must be defined via variables (on theme scope), apart from that: no hard coded colors allowed ever
- different component combinations might require different styles for the child, depending on what parent they got (e.g. a slide should cause it's children to be styled like in a presentation) - use clear parent-scoped selectors for that
- everything must be fully responsive, consider mobile-first approach 
  - verify at common phone, tablet, and desktop widths.
  - nested combinations must also remain usable on small screens.
- only small usage of external libraries if even needed (default theme would be best without), if any used they must be open source and lightweight
- consider additional "attributes" and/or "classes" for adjusting components. They must be published via the theme.xml
  - prefer attributes for detailed behavior and classes for broader styling adjustments.
  - the styles should be setup in 3 layers: 1st layer are the style sets (e.g. changing colors / contrast), 2nd layer are component specific CSS classes (e.g. whether the table has alternating row colors), and 3rd layer is adjusting details  (e.g. setting "target" for links)
  - no detailed requirements here, just be creative and think of what could be useful for each component
- each component should be fully functional (e.g. collapsible should hide content by default, have an attribute for changing this default behavior, and swap the open/close label when clicking )
  - interactive components must work out of the box
  - keyboard usability and visible focus states must be considered for interactive elements
- create sample content to test every thinkable combination of components to ensure its styles are working together 
  - cover all components, interactive states, nesting/layout combinations, parent-dependent styling situations, and all relevant style sets/modes
  - the goal is representative coverage, not literally every possible combination
- accessibility standards must be considered from the start
  - ensure sufficient contrast, visible focus styles, semantic markup, and usable keyboard interaction where applicable
- the result must be easy to reuse as a base for future themes
  - keep the "default" theme structured, generic, and clean enough to be copied as a starting point

## Steps

1. Starting with "default" theme to give everything a place and ensure all components are functional working.
   - Build the full theme structure first: `theme.xml`, templates, assets, and all supported components.
2. Define the "clean" style set (bright mode only for now) with as many variables (style tokens) as needed for that style set. See requirements for that.
   - Define the token model early so the theme stays reusable and consistent.
3. Add additional attributes and classes to the components. Think of what could become useful. See examples in the requirements for inspiration.
   - Document every supported option in `theme.xml`.
4. Make everything responsive. Consider mobile-first approach. Add additional sample content to combine/nest components in different ways to ensure everything is looking good together.
   - Use realistic layout and nesting examples, not only isolated component cases.
5. Add a dark mode for the "clean" style set of the "default" theme.
   - The dark mode should be activated automatically if the browser settings prefer it (prefers-color-scheme: dark`).
6. Add a second "colored" style set including a dark mode version of it.
   - Keep the palette coherent with the general TeamApps visual direction (e.g. bright blue, dark yellow, etc.).
7. Start implementing the "bgf" theme as specified in the given design file. Start with a copy of the "default" theme. Adjust the default theme if needed to make it simpler for reusing/copying into a new theme, if needed.
   - If the "default" theme needs structural improvements for reuse, improve it first and then copy it into "bgf".
