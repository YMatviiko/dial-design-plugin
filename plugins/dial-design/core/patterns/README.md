# DIAL page patterns

Page templates built from the latest DIAL Chat 2.0 Figma designs. Prototypes copy one
(`kit-lookup.mjs pattern <name> --source > page.tpl.html`), add the new feature in the template, and build it
(`kit-lookup.mjs pattern page.tpl.html > page.html`). Files starting with `_` are partials, included by patterns.

## Template syntax

| Marker | Becomes |
|---|---|
| `<!-- kit-link -->` | The kit stylesheet `<link>`, pinned to the installed version |
| `<!-- kit-theme -->` | The DIAL light/dark themes (saved copy of ai-dial-chat-themes) + a theme toggle. Put it in `<head>` right after `kit-link`; every pattern has it. With it, `asset` markers whose art has a `-dark` twin emit both versions and the page shows the one for the current theme. Preview with `?theme=dark` |
| `<!-- kit-dataviz -->` | The DIAL chart colours (`data-dv="teal-tide"` → the colour at 80%) and the 0.5px stroke between stacked segments (`data-dv-stack`). Put it in `<head>` after `kit-theme`; pages that colour a chart need it (see `core/dataviz.md`) |
| `<!-- kit-grid -->` | The live kit Grid block (AG Grid + the kit's theme, `kit-lookup.mjs grid`). Put it in `<head>` after `kit-link`; then call `dialGrid()` from the page script |
| `<!-- include: navigation … -->` | The shared left navigation (options below) |
| `<!-- render: Name {"props":"json"} -->` | The real kit component, rendered now. One line |
| `<!-- wrap: Name {"props":"json"} -->` … `<!-- /wrap -->` | A kit component (Popup, SideDrawer, Card…) **around your markup**: the markup becomes its `children`, or the prop named by `"@slot"` (e.g. `{"@slot":"footer"}`). Nests; markers inside are expanded too |
| `<!-- icon: tabler-name 16\|20\|24 [classes] -->` | A Tabler icon (`-filled` for filled), coloured with a kit `text-*` class |
| `<!-- asset: name [height] -->` | An image from `assets/` (SVG or PNG) as an inline `<img>` |

In render props, `"@icon:name[:size]"` is a Tabler icon element and `"@asset:name"` is an asset's data URI (for
`src` / `iconUrl` props, e.g. `Avatar`, `EntityIdentity`). Handlers are added automatically; `"onBack": true` shows
a Back button, `"onX": null` hides a control. Inside `{"@component":"div", …}` a `"style"` string is kept.

Everything else is plain HTML with kit classes. Exact layout sizes from the design may be inline px
(`style="width: 336px"`); spacing and colours never.

## Navigation options

`<!-- include: navigation [collapsed] [active=ID] [chat=N] [chat-title="…"] [menu=N] [user=open] [item="Label|icon"] -->`

- `collapsed`: the 72px icon rail (builders, editors, task form/view) instead of the 336px sidebar.
- `active=new-chat|scheduled|catalog|files`: the current main page (tinted pill + `assets/nav-ID-active.svg`).
- `chat=N`: the open conversation row (rows 1–8 in `_navigation.html`); `chat-title="…"` renames it.
- `menu=N`: that row hovered with its "more" button (what the chat actions menu opens from).
- `user=open`: the footer UserMenu trigger pressed (the user menu is open).
- `item="Label|tabler-icon"`: adds a main nav item for a **new page** (after File manager); `active=item`
  highlights it. Use it when prototyping a new top-level page.

## Filter + sort options

`<!-- include: filter-sort [search="…"] [noview] [filter=open] [sort=open] [applied="A|B"] [filter-title="…"] [filter-items="A|B|…"] [sort-title="…"] [sort-items="A|B|…"] [sort-by="B"] -->`

The shared toolbar of any browse list (catalog, tasks, files, toolsets): search, grid/list switch, icon-only **Sort** and
**Filter** buttons and, under them, the applied filters as removable chips. Put it in a `flex flex-col gap-4` section under the
title row; the `filter-sort` pattern shows it on a neutral list page.

- `search="…"`: the search placeholder. `noview`: drop the grid/list switch.
- `filter=open`: the Filter button pressed and its list open (checkbox rows, a caption, "Clear all"). `filter-title="…"` is the
  caption (default Topics), `filter-items="A|B|C"` the rows.
- `applied="A|B"`: those filters are applied: their rows are checked, they show as chips under the search, "Clear all" is
  enabled and the Filter icon carries the accent dot. With three or more, a "Clear all" link follows the chips.
- `sort=open`: the Sort button pressed and its list open: the same list, one tinted row, no checkboxes. `sort-title="…"` is the
  caption (default Sort by), `sort-items="A|B|C"` the options, `sort-by="B"` the current one.
- A sort is always applied, so the Sort icon never gets a mark.

## Assets

Brand art and icons the kit doesn't ship, exported from Figma: `dial-chat-logo`, `dial-mark`, nav icons
(`nav-*`), gradient icons (`sparkles`), status/warning marks, model and provider logos (`model-gpt`,
`chat-model-*`, `catalog-icon-*`, `quickapp-model-*`), file-type icons (`files-*`, `file-pdf`, `file-code`), sample
images. Shared art has a plain name; area-specific art is prefixed with its area. Before adding one, check for an
existing file with the same art.

## Pattern header

Every pattern starts with:

```html
<!doctype html>
<!-- DIAL prototype — not production code -->
<!-- pattern-meta area="Catalog" layout="Browse list: …" checked-with-kit="0.16.4" -->
<!-- Pattern: … Source of truth: Figma "…" (file key), page "…", frame <id> "…". -->
```

`kit-lookup.mjs patterns` builds the pattern list from the `pattern-meta` line, so a new pattern needs no edit
anywhere else. `layout` says what the screen is **structurally** (both skills pick patterns by layout);
`checked-with-kit` is the kit version the pattern was last built and checked with.

## Rules for pattern markup

Patterns teach both skills, including the React one, so they must model the real components:
- every kit component is a `render` or `wrap` marker — never a hand-built copy of its look (a browse card is
  `<!-- wrap: CardShell {…} -->`, not an `<article>` with CardShell's classes). The validator fails a hand-built CardShell;
- static stand-ins (the markdown editor block, a static tooltip, hand-built tables) only where the kit component
  can't render statically, with a comment saying so.

## Adding or updating a pattern (maintainers)

Open the plugin repo in Claude Code: the `dial-pattern-maintainer` skill (repo-only, `.claude/skills/`) walks
through it: Figma frame → template → build → validate → screenshot compare → `node check-release.mjs`.
