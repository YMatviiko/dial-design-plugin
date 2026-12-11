#!/usr/bin/env node
// Deterministic checker for dial-html-prototype.
// Usage: node validate-html.mjs prototype.html [more.html ...]
// Needs @epam/ai-dial-ui-kit installed (reads node_modules/@epam/ai-dial-ui-kit/dist/index.css).
// Errors fail the run (exit 1); warnings are printed but pass.
//   error   class (in markup or set from <script>) that is not in the kit CSS; tabler-icon* is the only exception
//   error   class defined in the file's own <style> (use kit classes; use data-* or id for JS hooks)
//   error   raw design value in style="", own <style>, SVG paint attributes or script-set styles:
//           hex / colour functions / named colours, any length unit except 0 and %, var() of a non-kit variable
//           (exception: px for layout sizes — width/height and their min/max — when the kit has no class)
//   error   custom property (--x) declared in the file: prototypes are light theme only, no overrides
//   error   kit stylesheet missing / not rel=stylesheet / not pinned to the installed version
//   error   any other stylesheet, @import, or external <script src> (Google Fonts is the only extra allowed;
//           the one allowed script is AG Grid from the kit-grid block, pinned to the kit's AG Grid version)
//   error   dialGrid() called without the kit-grid block (kit-lookup.mjs grid)
//   error   Inter not loaded or not set on body; missing "DIAL prototype" comment
//   error   interactive markup but no data-dial-component tags; 1.0 data-dial-component (Dial*)
//   error   legacy 1.0 token (bg-layer-0…4, text-accent-primary…) and hand-built copies of kit components
//           (e.g. a CardShell look without the real CardShell): shared rules in core/kit-rules.mjs
//   error   chart colours (core/dataviz.md): data-dv / data-dv-stack without the kit-dataviz block, an edited block, a
//           data-dv name that is not a DIAL chart colour, a chart (data-chart) with two or more series and no legend
//           (data-legend), or a legend that misses one of the chart's colours
//   warning data-dial-component name not found in the kit manifest
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadKitCss, suggest as kitSuggest, checkClassList, isIconClass } from '../../core/kit-rules.mjs';
import { themeBlockCss } from '../../core/themes.mjs';
import { datavizBlockCss, slugs as datavizSlugs } from '../../core/dataviz.mjs';

function findUp(start, rel) {
  for (let d = start; ; d = dirname(d)) {
    if (existsSync(join(d, rel))) return join(d, rel);
    if (dirname(d) === d) return null;
  }
}
const here = dirname(fileURLToPath(import.meta.url));
const REL = 'node_modules/@epam/ai-dial-ui-kit/dist/index.css';
const cssPath = findUp(process.cwd(), REL) ?? findUp(here, REL);
if (!cssPath) {
  console.error('FAIL: kit stylesheet not found (' + REL + '). Is @epam/ai-dial-ui-kit installed? Run the Setup Check.');
  process.exit(1);
}
const kitVersion = JSON.parse(readFileSync(cssPath.replace(/dist\/index\.css$/, 'package.json'), 'utf8')).version;
const KIT_HREF = `https://cdn.jsdelivr.net/npm/@epam/ai-dial-ui-kit@${kitVersion}/dist/index.css`;
// AG Grid version the kit's Grid uses: the only external script allowed, and only via the kit-grid block.
const kitPath = cssPath.replace(/\/dist\/index\.css$/, '');
function agGridVersion() {
  const dep = JSON.parse(readFileSync(join(kitPath, 'package.json'), 'utf8')).dependencies?.['ag-grid-community'] ?? '';
  const want = dep.replace(/^[^\d]*/, '');
  const bundled = join(kitPath, 'dist/node_modules/ag-grid-community/dist/package/main.esm.js');
  if (existsSync(bundled)) {
    const src = readFileSync(bundled, 'utf8');
    if (want && src.includes(`"${want}"`)) return want;
    const m = src.match(/var \w+ = "(\d+\.\d+\.\d+)", \w+ = 2e3/);
    if (m) return m[1];
  }
  return want || null;
}
const AG_VERSION = agGridVersion();
const AG_SRC = AG_VERSION && `https://cdn.jsdelivr.net/npm/ag-grid-community@${AG_VERSION}/dist/ag-grid-community.min.js`;
const manifestPath = cssPath.replace(/index\.css$/, 'components-manifest.json');
const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : null;
const componentNames = manifest ? new Set(manifest.components.map((c) => c.name)) : null;

const { classes: kitClasses, vars: kitVars, fixedColour } = loadKitCss(cssPath);
const THEME_CSS = themeBlockCss();
const DATAVIZ_CSS = datavizBlockCss();
const DV_SLUGS = new Set(datavizSlugs());
const LAYOUT_SIZES = new Set(['width', 'min-width', 'max-width', 'height', 'min-height', 'max-height', 'flex-basis']);

const NAMED_COLOURS = new Set(('aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen').split(' '));
const suggest = (cls) => kitSuggest(cls, kitClasses);

const files = process.argv.slice(2);
if (!files.length) { console.error('Usage: node validate-html.mjs file.html [...]'); process.exit(2); }

const findings = [];
const blank = (s) => s.replace(/[^\n]/g, ' '); // keep offsets/lines stable when masking

for (const file of files) {
  if (!existsSync(file)) { findings.push({ file, line: 0, col: 0, level: 'error', rule: 'missing-file', msg: 'file not found' }); continue; }
  const raw = readFileSync(file, 'utf8');
  const nl = [];
  for (let i = 0; i < raw.length; i++) if (raw[i] === '\n') nl.push(i);
  const lineOf = (i) => { let lo = 0, hi = nl.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (nl[mid] < i) lo = mid + 1; else hi = mid; } return lo + 1; };
  const add = (at, level, rule, msg) => findings.push({ file, line: lineOf(at), col: at, level, rule, msg });

  // Mask scripts first (so "<!--" inside a JS string can't hide markup), then comments.
  const scripts = [...raw.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  let text = raw;
  for (const s of scripts) { const start = s.index + s[0].indexOf('>') + 1; text = text.slice(0, start) + blank(s[2]) + text.slice(start + s[2].length); }
  text = text.replace(/<!--[\s\S]*?(?:-->|$)/g, blank);

  // ---- value checks shared by style="", own <style>, SVG paint attributes and script-set styles
  const checkValue = (value, at, allowPx = false) => {
    const v = value.replace(/url\([^)]*\)/gi, blank); // url(#gradient) and file names are not colours
    for (const h of v.matchAll(/#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})\b/g))
      add(at + h.index, 'error', 'raw-value', `Raw hex colour "${h[0]}" — use a kit colour class.`);
    for (const h of v.matchAll(/\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix)\(/gi))
      add(at + h.index, 'error', 'raw-value', `Raw colour function "${h[1]}()" — use a kit colour class.`);
    for (const h of v.matchAll(/(?<![\w#-])([a-z]+)(?![\w-]|\()/gi))
      if (NAMED_COLOURS.has(h[1].toLowerCase()))
        add(at + h.index, 'error', 'raw-value', `Named colour "${h[1]}" — use a kit colour class.`);
    for (const h of v.matchAll(/(?<![\w#.-])-?(\d*\.?\d+)(px|r?em|pt|pc|vh|vw|dvh|svh|lvh|vmin|vmax|ch|ex|cm|mm|in|q)\b/gi))
      if (parseFloat(h[1]) !== 0 && !(allowPx && h[2].toLowerCase() === 'px'))
        add(at + h.index, 'error', 'raw-value', `Raw "${h[0]}" — use a kit spacing/size class (find one: node kit-lookup.mjs classes <regex>).`);
    for (const h of v.matchAll(/var\(\s*(--[\w-]+)/g))
      if (!kitVars.has(h[1]))
        add(at + h.index, 'error', 'unknown-variable', `"${h[1]}" is not a kit variable.`);
  };
  // declarations "a: b; c: d" starting at absolute offset `at`
  const checkDecls = (decls, at) => {
    const clean = decls.replace(/\/\*[\s\S]*?\*\//g, blank);
    for (const d of clean.matchAll(/([^;{}]+?):([^;{}]*)/g)) {
      const prop = d[1].trim();
      if (prop.startsWith('--')) add(at + d.index, 'error', 'no-theme-override', `Custom property "${prop}" declared — prototypes use the kit's light theme as is.`);
      // Exact layout sizes from a design (e.g. a 336px sidebar) may be px when the kit has no class; spacing and colour may not.
      checkValue(d[2], at + d.index + d[1].length + 1, LAYOUT_SIZES.has(prop.toLowerCase()));
    }
  };

  // ---- own <style>: no class definitions, no @import, values checked
  for (const b of text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
    const start = b.index + b[0].indexOf('>') + 1;
    // The generated theme block (kit-lookup.mjs theme block) is the one place theme variables may be declared;
    // it must match the saved themes exactly.
    if (/\bdata-kit-theme\b/.test(b[0].slice(0, b[0].indexOf('>')))) {
      if (b[1].trim() !== THEME_CSS.trim())
        add(start, 'error', 'theme-block-edited', 'The kit-theme block differs from the saved DIAL themes — don\'t edit it; rebuild the page (or paste a fresh "kit-lookup.mjs theme block").');
      continue;
    }
    // The generated kit-dataviz block holds the chart colours (hex at 80% opacity) and the stroke between stacked segments:
    // the one place those values may be written, and it must match core/dataviz.json exactly.
    if (/\bdata-kit-dataviz\b/.test(b[0].slice(0, b[0].indexOf('>')))) {
      if (b[1].trim() !== DATAVIZ_CSS.trim())
        add(start, 'error', 'dataviz-block-edited', 'The kit-dataviz block differs from the saved DIAL chart colours — don\'t edit it; rebuild the page (or paste a fresh "kit-lookup.mjs dataviz block").');
      continue;
    }
    const body = b[1].replace(/\/\*[\s\S]*?\*\//g, blank);
    for (const m of body.matchAll(/@import\b/g)) add(start + m.index, 'error', 'no-extra-css', '@import is not allowed — the kit stylesheet and Inter are the only CSS.');
    for (const r of body.matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
      const sel = r[1].replace(/url\([^)]*\)/g, '');
      for (const c of sel.matchAll(/\.(-?[A-Za-z_][\w-]*)/g))
        add(start + r.index + c.index, 'error', 'own-class', `Own class ".${c[1]}" defined — style with kit classes only; use data-* or id for JS hooks.`);
      checkDecls(r[2], start + r.index + r[1].length + 1);
    }
  }

  // ---- style="" attributes
  for (const m of text.matchAll(/(?<![\w:-])style\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
    const v = m[1] ?? m[2];
    checkDecls(v, m.index + m[0].indexOf(v));
  }

  // ---- SVG paint attributes
  for (const m of text.matchAll(/(?<![\w:-])(fill|stroke|stop-color|flood-color|lighting-color|color)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
    const v = (m[2] ?? m[3]).trim();
    // var(--kit-token, fallback) is a kit token (the kit's own icons use it); only a kit variable counts.
    const kitVar = v.match(/^var\(\s*(--[\w-]+)/);
    if (kitVar && kitVars.has(kitVar[1])) continue;
    if (!/^(none|currentColor|transparent|inherit|url\(#[^)]*\))$/i.test(v))
      add(m.index, 'error', 'raw-value', `${m[1]}="${v}" — SVGs use stroke/fill="currentColor" (or none) and get colour from a kit text-* class.`);
  }

  // ---- class="" in markup
  // `at` = absolute offset of `list`, so each token is reported on its own line/column
  const entities = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" };
  const checkClasses = (list, at, where) => {
    const tokens = [...list.matchAll(/\S+/g)]
      .map((t) => ({ at: at + t.index, cls: t[0].replace(/&(amp|lt|gt|quot|#39);/g, (e) => entities[e]) })) // attribute values are HTML-escaped
      .filter((t) => !/[${}]/.test(t.cls)); // template placeholder
    const pos = new Map(tokens.map((t) => [t.cls, t.at]));
    for (const f of checkClassList(tokens.map((t) => t.cls), { kitClasses, fixedColour, scope: 'html', where }))
      add(pos.get(f.cls) ?? at, f.level, f.rule, f.msg);
  };
  const valueAt = (m, v) => m.index + m[0].lastIndexOf(v);
  for (const m of text.matchAll(/(?<![\w:.-])class\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/gi)) {
    const v = m[1] ?? m[2] ?? m[3];
    checkClasses(v, valueAt(m, v), '');
  }

  // ---- scripts: external src, classes and styles set from JS
  for (const s of scripts) {
    if (/\bsrc\s*=/i.test(s[1])) {
      const src = (s[1].match(/\bsrc\s*=\s*["']?([^"'\s>]+)/i) || [])[1] ?? '';
      if (AG_SRC && src === AG_SRC) continue;
      if (/ag-grid/i.test(src)) {
        add(s.index, 'error', 'grid-version', AG_SRC
          ? `AG Grid must come from the kit-grid block, pinned to the kit's version: "${AG_SRC}". Regenerate it: node kit-lookup.mjs grid.`
          : `This kit has no 2.0 Grid to match; use the static tables from the "tables" pattern.`);
        continue;
      }
      add(s.index, 'error', /tailwind|twind|unocss/i.test(src) ? 'no-tailwind-cdn' : 'no-external-script',
        `External script "${src}" — only a small inline <script> is allowed (no frameworks, no Tailwind runtime).`);
    }
    const start = s.index + s[0].indexOf('>') + 1;
    const js = s[2].replace(/\$\{(?:[^{}]|\{[^{}]*\})*\}/g, blank); // drop template expressions, keep offsets
    for (const m of js.matchAll(/(?<![\w-])class\s*=\s*(?:\\?"([^"\\]*)\\?"|'([^']*)')/g)) { const v = m[1] ?? m[2]; checkClasses(v, start + valueAt(m, v), ' (in script markup)'); }
    // Only arguments that are a bare string literal are class names (toggle's 2nd argument is a condition).
    for (const m of js.matchAll(/classList\.(add|remove|toggle|replace|contains)\(/g)) {
      let depth = 1, i = m.index + m[0].length, arg = '', argAt = i;
      const args = [];
      for (; i < js.length && depth; i++) {
        const ch = js[i];
        if ('([{'.includes(ch)) depth++;
        else if (')]}'.includes(ch)) depth--;
        if (depth === 0 || (depth === 1 && ch === ',')) { args.push([arg, argAt]); arg = ''; argAt = i + 1; continue; }
        arg += ch;
      }
      const literal = m[1] === 'toggle' ? args.slice(0, 1) : args;
      for (const [a, at] of literal) {
        const q = a.match(/^\s*(['"`])([^'"`]*)\1\s*$/);
        if (q) checkClasses(q[2], start + at + a.indexOf(q[2]), ' (set from script)');
      }
    }
    for (const m of js.matchAll(/\bclassName\s*[+]?=\s*(['"`])([^'"`]*)\1/g)) checkClasses(m[2], start + valueAt(m, m[2]), ' (set from script)');
    for (const m of js.matchAll(/setAttribute\(\s*['"]class['"]\s*,\s*(['"`])([^'"`]*)\1/g)) checkClasses(m[2], start + valueAt(m, m[2]), ' (set from script)');
    for (const m of js.matchAll(/\.style\.[\w]+\s*=\s*(['"`])([^'"`]*)\1/g)) checkValue(m[2], start + valueAt(m, m[2]));
    for (const m of js.matchAll(/(?:cssText\s*=|setAttribute\(\s*['"]style['"]\s*,)\s*(['"`])([^'"`]*)\1/g)) checkDecls(m[2], start + valueAt(m, m[2]));
  }

  // ---- live grid: dialGrid() needs the generated kit-grid block
  const ownJs = scripts.filter((s) => !/\bdata-kit-grid\b/.test(s[1])).map((s) => s[2]).join('\n');
  if (/\bdialGrid\s*\(/.test(ownJs) && !scripts.some((s) => /\bdata-kit-grid\b/.test(s[1])))
    add(0, 'error', 'grid-missing', 'dialGrid() is called but the kit-grid block is missing. Paste the output of "node kit-lookup.mjs grid" into <head> (or use the <!-- kit-grid --> marker in a template).');

  // ---- theme block: light/dark asset pairs and the toggle need it
  const hasThemeBlock = /<style\b[^>]*\bdata-kit-theme\b/i.test(text);
  if (!hasThemeBlock && /data-theme-only=/.test(text))
    add(0, 'error', 'theme-missing', 'Light/dark asset pairs (data-theme-only) without the kit-theme block — both versions show. Add <!-- kit-theme --> to the template\'s <head> (or paste "kit-lookup.mjs theme block").');
  if (!hasThemeBlock)
    add(0, 'warning', 'no-theme-block', 'No kit-theme block: the page shows kit fallback colours (close to, not exactly, the DIAL light theme) and can\'t switch to dark. Add <!-- kit-theme --> after <!-- kit-link -->.');

  // ---- chart colours (core/dataviz.md): the generated block, DIAL colour names, a legend on every multi-series chart
  const hasDvBlock = /<style\b[^>]*\bdata-kit-dataviz\b/i.test(text);
  const dvUses = [...text.matchAll(/\bdata-dv\s*=\s*"([^"]*)"/g)];
  if (!hasDvBlock && (dvUses.length || /\bdata-dv-stack\s*=/.test(text)))
    add(dvUses[0]?.index ?? 0, 'error', 'dataviz-missing', 'data-dv / data-dv-stack without the kit-dataviz block — the series have no colour and the segments no stroke. Add <!-- kit-dataviz --> to the template\'s <head> (or paste "kit-lookup.mjs dataviz block").');
  for (const m of dvUses)
    if (!DV_SLUGS.has(m[1]))
      add(m.index, 'error', 'dataviz-unknown-colour', `data-dv="${m[1]}" is not a DIAL chart colour — use one of: ${[...DV_SLUGS].join(', ')} (kit-lookup.mjs dataviz).`);
  // The extent of the element whose opening tag starts at `open` (balanced on its own tag name).
  const elementEnd = (open) => {
    const tag = open[1].toLowerCase(), re = new RegExp(`<(/?)${tag}\\b[^>]*?(/?)>`, 'gi');
    re.lastIndex = open.index + open[0].length;
    for (let depth = 1, m; (m = re.exec(text));) { if (m[1]) depth--; else if (!m[2]) depth++; if (!depth) return m.index + m[0].length; }
    return text.length;
  };
  const dvIn = (from, to) => new Set([...text.slice(from, to).matchAll(/\bdata-dv\s*=\s*"([^"]*)"/g)].map((m) => m[1]));
  for (const c of text.matchAll(/<(\w+)\b[^>]*\bdata-chart\s*=\s*"([^"]*)"[^>]*>/g)) {
    const series = dvIn(c.index, elementEnd(c));
    if (series.size < 2) continue; // one series: the chart's title names it
    const lg = [...text.matchAll(/<(\w+)\b[^>]*\bdata-legend\s*=\s*"([^"]*)"[^>]*>/g)].find((l) => l[2] === c[2]);
    if (!lg) { add(c.index, 'error', 'chart-legend', `Chart "${c[2]}" shows ${series.size} series but has no legend — add an element with data-legend="${c[2]}" holding a data-dv swatch and the name of every series.`); continue; }
    const listed = dvIn(lg.index, elementEnd(lg));
    const missing = [...series].filter((x) => !listed.has(x));
    if (missing.length) add(lg.index, 'error', 'chart-legend-incomplete', `Legend of chart "${c[2]}" misses ${missing.join(', ')} — one swatch (data-dv) and name per series drawn.`);
  }

  // ---- stylesheets and fonts
  const links = [...text.matchAll(/<link\b[^>]*>/gi)].map((m) => {
    const attr = (n) => (m[0].match(new RegExp(`\\b${n}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i')) || []).slice(1).find((x) => x !== undefined) ?? '';
    return { at: m.index, rel: attr('rel').toLowerCase(), href: attr('href') };
  });
  const kitLinks = links.filter((l) => /ai-dial-ui-kit/.test(l.href));
  if (!kitLinks.length) add(0, 'error', 'no-kit-stylesheet', `Kit stylesheet is not linked. Paste: <link rel="stylesheet" href="${KIT_HREF}">`);
  for (const l of kitLinks)
    if (l.rel !== 'stylesheet' || l.href !== KIT_HREF)
      add(l.at, 'error', 'kit-version', `Kit link must be exactly <link rel="stylesheet" href="${KIT_HREF}"> (installed version ${kitVersion}).`);
  for (const l of links)
    if (l.rel.includes('stylesheet') && !/ai-dial-ui-kit/.test(l.href) && !/^https:\/\/fonts\.googleapis\.com\//.test(l.href))
      add(l.at, 'error', /tailwind/i.test(l.href) ? 'no-tailwind-cdn' : 'no-extra-css', `Extra stylesheet "${l.href}" — only the kit stylesheet and Google Fonts (Inter) are allowed.`);
  if (!links.some((l) => /fonts\.googleapis\.com\/css2?\?[^"']*family=Inter\b/.test(l.href)))
    add(0, 'error', 'no-inter', 'Inter is not loaded — add the Google Fonts <link> for Inter (the kit ships no font file).');
  if (!/body[^{]*\{[^}]*font-family\s*:\s*['"]?Inter\b/i.test([...text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((b) => b[1]).join('\n')))
    add(0, 'error', 'no-inter', 'Set body { font-family: Inter, system-ui, sans-serif; } in a <style> block.');
  if (!/<!--\s*DIAL prototype/i.test(raw))
    add(0, 'error', 'no-prototype-label', 'Missing "<!-- DIAL prototype — not production code -->" comment at the top.');

  // ---- hidden attribute next to a display utility: the utility wins, so the element stays visible
  for (const m of text.matchAll(/<[a-z][\w-]*\b[^>]*>/gi)) {
    const tag = m[0];
    if (/\shidden(?=[\s>=\/])/i.test(tag) && /\bclass\s*=\s*["'][^"']*(?<![\w:-])(flex|grid|block|inline-flex|inline-block)(?![\w-])/i.test(tag))
      add(m.index, 'warning', 'hidden-attr', 'hidden attribute is overridden by the display class — toggle the kit "hidden" class instead.');
  }

  // ---- component tags
  const tags = [...text.matchAll(/data-dial-component\s*=\s*["']([^"']+)["']/g)];
  if (!tags.length && /<(button|input|select|textarea)\b/i.test(text))
    add(0, 'error', 'no-component-tags', 'Interactive elements but no data-dial-component tags — tag every imitated component with its real 2.0 name.');
  for (const m of tags) {
    const name = m[1];
    if (/^Dial[A-Z]/.test(name))
      add(m.index, 'error', 'no-1.0-components', `"${name}" is a 1.0 component — use its 2.0 replacement.`);
    else if (componentNames && !componentNames.has(name))
      add(m.index, 'warning', 'unknown-component', `"${name}" is not in the kit manifest — check with kit-lookup.mjs search, or drop the tag for plain layout.`);
  }
}

console.log(`dial-html-prototype validator — kit ${kitVersion} css: ${cssPath} (${kitClasses.size} classes known)`);
console.log(`files checked: ${files.length}`);
const errors = findings.filter((f) => f.level === 'error');
const warnings = findings.filter((f) => f.level === 'warning');
const show = (list) => {
  const seen = new Set();
  for (const f of [...list].sort((a, b) => a.file.localeCompare(b.file) || a.col - b.col)) {
    const k = `${f.file}:${f.col}:${f.rule}:${f.msg}`;
    if (seen.has(k)) continue;
    seen.add(k);
    console.log(`  ${f.file}:${f.line} [${f.rule}] ${f.msg}`);
  }
};
if (warnings.length) { console.log(`\n${warnings.length} warning(s):\n`); show(warnings); }
if (!errors.length) { console.log('\nPASS' + (warnings.length ? ' — no blocking violations (warnings above).' : ' — no violations found.')); process.exit(0); }
console.log(`\nFAIL — ${errors.length} error(s):\n`); show(errors);
process.exit(1);
