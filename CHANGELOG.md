# Changelog

Versioning (semver): **patch** = wording or pattern fix · **minor** = new pattern, rule or command · **major** = a
change that can block work that used to pass (e.g. a stricter validator). Each entry names the
`@epam/ai-dial-ui-kit` version it was checked with.

## 3.1.0 — 2026-12-10

Filter + sort toolbar as a shared pattern, `UserMenu` in the navigation, DIAL chart colours and chart rules. Checked with `@epam/ai-dial-ui-kit` 0.17.8
(and ai-dial-chat-themes @ 44c8ea1, unchanged). Minor: new patterns, a shared partial and new rules that only apply to pages with charts; nothing that passed before fails.

### Kit 0.17.8
- No component or export was removed since 0.16.4. New: `UserMenu`, `Link`, `SkeletonShimmer`, a `SideDrawer` footer,
  `ButtonVariant.Tertiary` / `Inverted`. The 0.17 breaking changes (inverted `InteractiveTooltip`, `Select` single value,
  skeleton widths) touch no pattern.
- The kit is not fully 2.0 yet: about 40 `Dial*` (1.0) components are still exported. They stay tagged 1.0 in the kit's
  manifest, so the "never use a 1.0 component" rule still holds.
- All patterns now say `checked-with-kit="0.17.8"`.

### Shared core
- **New pattern `filter-sort` + shared partial `_filter-sort.html`**: the toolbar for any browse list (catalog, tasks,
  files, toolsets) from the Catalog filter frames (2038:35498, 2038:42195, 2038:42938, 2038:43660): search, grid/list
  switch, icon-only **Sort** and **Filter** buttons, each opening a list under it, applied filters as removable chips.
  - Filter list: a kit `Dropdown` of checkbox rows (`MenuItemMark.Checkbox`, `selectable`) with a caption and "Clear all".
  - Sort list: the same list for one choice (`MenuItemMark.Tint`), no checkboxes, no "Clear all" (the sort list has no
    desktop frame; options from the mobile "Sorting" frame, per the design owner).
  - A sort is always applied, so the Sort icon never gets a mark; the Filter icon gets an accent dot only while filters
    are applied (custom icon, drawn with tokens, so it works in light and dark).
  - Used with `<!-- include: filter-sort … -->`; options `search`, `noview`, `filter=open`, `sort=open`, `applied`,
    `filter-title`, `filter-items`, `sort-title`, `sort-items`, `sort-by` (see `core/patterns/README.md`).
- **`catalog`** uses the partial and the new toolbar: "All entities" + count + Folders link, then the one-row toolbar
  (replaces "Browse", the labelled "Recently Updated" sort link and the outlined "From" button).
- **Navigation footer: the kit `UserMenu`** replaces the hand-built user button in `_navigation` and
  `_navigation-collapsed` (`compact` in the rail). Same look; `user=open` forces the pressed fill, because the kit does
  not style an open `UserMenu` trigger. `settings-menu` now hooks its overlay instead of the nav button.
- **`kit-lookup.mjs` includes**: any partial can use `<!-- if: key --> … <!-- else --> … <!-- /if -->` and `{{token}}`.
- **Docs**: `layouts.md` (toolbar, "searching, filtering or sorting any list → `filter-sort`"), `recipes.md` (sort and
  filter controls; `Search` is 40px and ignores `size: "large"`), `react.md`, `dial-design-vibecode/SKILL.md`: the sort
  control is an icon-only `GhostIconButton`, no longer a labelled `GhostButton`.

### Charts (DIAL data-viz colours)
- **`core/dataviz.md` + `core/dataviz.json`**: the 14 chart colours at 80% opacity in three priority-ordered groups (Group 1
  bars by model, key, usage; Group 2 budget, usage type; Group 3 harness), plus the grey for "Other". Source: the design
  owner's `chart-colour-groups.html` and `chart_color_final_v2.html`. Rules: one group per chart, colour follows the entity,
  more than 14 series fold into "Other", a **0.5px stroke in the page background between stacked segments**, and **a legend
  on every chart with two or more series**. The doc records the accepted decision: contrast on light is 1.45–2.41:1 (below 3:1),
  accepted because the legend names every series.
- **`kit-lookup.mjs dataviz [g1|g2|g3|block|table]`** and the **`<!-- kit-dataviz -->`** marker: a generated block (like `kit-theme`)
  that maps `data-dv="teal-tide"` to the colour and draws the stroke for `data-dv-stack="v|h"`, so pages carry no hex values.
- **Validator (HTML)**: errors for `data-dv` without the block, an edited block, a `data-dv` that isn't a palette colour, a
  `data-chart` with two or more colours and no `data-legend`, and a legend that misses one of the chart's colours.
  Raw hex for a series still fails `raw-value`.
- **New pattern `charts`**: a stacked column chart (Group 1), a stacked row with a value legend (Group 2) and one with an
  inline legend (Group 3), in light and dark. `check-release.mjs` builds and validates it, and checks that the tables in
  `dataviz.md` equal `dataviz.json`.
- Not done: the React validator does not check charts (the rules and `react.md` row describe them).
- Review notes recorded in `dataviz.md`: Group 2's first two colours (Green-Forest, Orange-Coral) are hard to tell apart with
  red-green colour blindness (simulated difference 3.3–3.8).

### Known differences from Figma (kit gaps, reported not worked around)
- `Search` is 40px with an 8px radius; Figma draws "Search Large", 48px with 12px. The kit has no large `Search`.
- `Tag` (`bordered`) text is 14px; Figma's filter chip is 12px.
- An open `GhostIconButton` / `UserMenu` trigger has no pressed style; the patterns force it with a small scoped rule.
- The saved themes do not define `shadow-sm-1` and `shadow-md-1` (report to ai-dial-chat-themes).

## 3.0.0 — 2026-11-17

Light and dark themes. Checked with `@epam/ai-dial-ui-kit` 0.16.4 and ai-dial-chat-themes @ 44c8ea1.
Major: the validators now fail classes they used to accept (fixed colours, `dark:` variants).

### Shared core
- **Saved copy of the DIAL themes** (`core/themes/config.json` from epam/ai-dial-chat-themes, with `SOURCE.json`).
- **`core/themes.md`**: how theming works (tokens on `<html>`, light/dark/system), the rules, where it's set up.
- **`kit-lookup.mjs theme`**: `token` (light and dark value), `check` (kit tokens a theme doesn't define, kit classes
  with fixed colours), `css`, `json`, `block` (prototype theme block), `recipe` (standalone-app files into a project), `update` (maintainers: refresh the saved copy).
- **`foundations.md`**: the token table shows light and dark values from the saved themes (it showed kit fallbacks,
  which differ from the light theme for 14 tokens, e.g. `text-primary`).
- **Validator rule `theme-breaking`** (both skills, error): kit classes with a fixed colour (worked out from the kit
  CSS: `text-white`, `text-red-500`, `ring-sky-400`, `border-[#F4CE46]` in 0.16.4), `bg-[#…]`-style colour classes,
  and `dark:` variants.
- **Dark assets**: `dial-chat-logo-dark`, `nav-new-chat-dark`, `chat-status-dark`; product logos in both versions from
  the themes repo (`model-garden-logo`, `launchpad-logo`, `admin-logo`).
- **Recipe for standalone apps** (`core/themes/react/`): `dial-theme.ts`, `DialThemeProvider.tsx` (`useDialTheme`:
  mode, themeId, setMode, image), `theme-init.js` (no light flash on reload). Same mechanism as DIAL Chat;
  `?theme=dark` previews. `kit-lookup.mjs theme recipe` writes it into a project (the live test agent couldn't copy files
  out of the plugin folder and retyped them).

### dial-design-vibecode
- Rule 10a: every screen works in light and dark; `ThemeScope` for a part of the screen in another theme.
- Setup Check step 4: finds out whether the app applies the DIAL themes; offers the recipe to standalone apps.
- "Look at it" also screenshots `?theme=dark`.
- Validator warnings: styles picked by theme (`isDark ? …`), a logo `<img>` with no dark version, an own dark block in
  a changed stylesheet. Fixed: project components named `Dial*` were reported as 1.0 kit components.

### dial-html-prototype
- **`<!-- kit-theme -->`** in every pattern: the real light and dark values, a toggle (bottom-right), `?theme=dark`,
  `?theme=system`, `?toggle=off`. Prototypes now show the production light colours instead of kit fallbacks.
  `asset` markers with a `-dark` twin switch automatically. The validator checks the block is unedited.
- Rule 3 is now "light and dark come from the theme block" (was "light theme only"). Workflow screenshots dark too.

### Release check
- Fails a pattern without `kit-theme` and a token table that doesn't match the saved themes; notes kit tokens a theme
  doesn't define, weak contrast of key pairs in either theme, and a newer themes config on GitHub. `--screenshots`
  writes light and dark.
- Found: both themes lack `shadow-sm-1` / `shadow-md-1`, which the kit reads (part of card shadows keeps its light tint
  in dark). Reported as a note; a theme-data fix.

## 2.0.0 — 2026-11-17

First release as one plugin. Merges `dial-design-vibecode` 1.0.1 and `dial-html-prototype` 1.2.0 around a shared core.
Checked with `@epam/ai-dial-ui-kit` 0.16.4.

### dial-design-vibecode
- **Starts every new screen from a DIAL page pattern.** The Component Mapping Plan now names the pattern and the layout
  kept from it; `react.md` explains how to read a pattern template as JSX and which static stand-ins not to port.
- **No more hand-built kit components.** New rule: use the component, never its look (`CardShell` for cards,
  `Popup` for backdrops, `Tooltip`, `NoDataContent`, `Badge`, `FormSection`).
- **No MCP server or restart needed.** Kit discovery goes through `core/kit-lookup.mjs` (`search`, `info`, `classes`,
  `patterns`, `status`). The MCP server is optional.
- **Kit version check:** `kit-lookup.mjs status` compares the project's kit with npm and lists the new 2.0 components;
  the skill never upgrades without asking.
- **Validator** (major: can fail code that used to pass) now checks class strings (`className`, `*ClassName`,
  `cn()`/`clsx()`/`classNames()`/`twMerge()`): legacy 1.0 tokens, hand-built components (CardShell look,
  `bg-backdrop`, `bg-control-inverted`, filled accent controls), `dial-kit-*` internals, and classes that are neither in
  the kit CSS nor in the project's CSS (a warning when the project runs its own Tailwind). It now finds the kit from
  the project folder (it used to look next to the skill, which fails when installed as a plugin).
- The validator is a normal file now; it's no longer embedded in SKILL.md.

### dial-html-prototype
- The pattern list comes from `kit-lookup.mjs patterns` (built from each pattern's new `pattern-meta` line) instead of
  a table in SKILL.md.
- New rule: cards are `CardShell`. The validator fails a hand-built CardShell and legacy 1.0 tokens (shared rules in
  `core/kit-rules.mjs`).
- `components.md` split: shared parts moved to `core/foundations.md`, `core/layouts.md`, `core/recipes.md`; HTML-only
  parts are in `html.md`.

### Patterns
- `catalog`, `catalog-details`, `catalog-delete`, `toolsets-details`: 42 hand-built cards replaced with the real
  `CardShell` (`wrap` marker). Pixel-identical in `catalog`; the cards now get CardShell's hover lift.
- `tables`: kit 0.16.4 dropped `sticky`, `inline-block`, `size-[8px]` and `border-info`; replaced with
  `style="position: sticky"`, `block`, `size-2`, `border-accent`.
- Every pattern has a `pattern-meta` line (area, layout, checked-with-kit).
- Toolbars: the sort control is the `GhostButton` (sort icon) as the trigger of a kit `Dropdown` with a check on the current
  option, and search results mark the match with the kit `Highlight` (pattern comments, `layouts.md`, `recipes.md`,
  `react.md`, vibecode rule 4). Found in the first live test: the agent used `InlineSelect` and plain text.

### From the live tests
- Both skills: type full `kit-lookup` commands, one per call. Claude Code blocks or prompts for shell functions,
  variables, loops and chains. `kit-lookup.mjs info` takes several names at once.
- dial-design-vibecode: when the project has no app shell, ask about the DIAL navigation (or say it was left out);
  new "Look at it" step: screenshot the page through the dev server when possible.
- `react.md`: add `@tabler/icons-react` to `package.json` when the project doesn't list it.
- New `kit-lookup.mjs type <Name>`: an interface's fields or an enum's members from the kit manifest (e.g. `DropdownItem`,
  `MenuItemMark`); `info` points to it for kit types in props. The third test session searched `node_modules` for these.
- `recipes.md`: `Badge` `textClassName` replaces the type class; truncate with `"dial-tiny-text truncate"`.

### Maintenance
- `check-release.mjs`: builds and validates every pattern against the newest (or a given) kit, checks the
  hand-built rules against the real rendered components, checks every class and component named in the core docs,
  and checks versions. Optional screenshots.
- `.github/workflows/kit-check.yml`: runs it weekly and opens an issue on failure.
- `dial-pattern-maintainer` skill (repo-only): updating patterns from Figma, adding rules, releasing.
