# Charts: DIAL data-viz colours and rules

The colours and rules for charts in DIAL products (usage, spend, budget, sessions). Source: the design owner's
`chart-colour-groups.html` and `chart_color_final_v2.html` (December 2026). The data is in `core/dataviz.json`; this file is
checked against it by `check-release.mjs`. Read the colours with `node <core>/kit-lookup.mjs dataviz [g1|g2|g3]`.

**Reference page:** `kit-lookup.mjs pattern charts` (a stacked column chart, a stacked row with a value legend, a stacked
row with an inline legend). Copy its markup; don't reinvent it.

## The rules

1. **Chart colours come only from the palette below.** 14 colours at 80% opacity, plus one grey for "Other". No other hue,
   no hex value, no kit status colour as a series colour (error, warning and success keep their meaning).
2. **One chart uses one group, in the group's priority order.** The first series gets the group's first colour, the second
   the second, and so on. The first five of every group are the ones used most (bold in the tables). Pick the group by what
   the chart breaks down:

   | Chart breaks down by | Group |
   |---|---|
   | Model, key, usage | Group 1 |
   | Budget, usage type, and any breakdown not named here (member, package…) | Group 2 |
   | Harness | Group 3 |

3. **Colour follows the entity, never its rank.** "Claude Code" has the same colour in every chart and on every page.
   Filtering a series out doesn't recolour the others; a new entity takes the next colour of the group that no entity in
   that chart already uses.
4. **More than 14 series: fold the rest into one "Other"** (`data-dv="other"`, the grey). Never repeat a colour inside a
   chart, never invent a 15th hue.
5. **A thin stroke separates the segments of a stack:** 0.5px in the page background, so it follows light and dark. Put
   `data-dv-stack="v"` on a column (segments stacked top to bottom) or `data-dv-stack="h"` on a row (left to right). Put the
   first series at the bottom of a column and at the left of a row.
6. **Every chart with two or more series has a legend.** The legend lists every series the chart draws, in the chart's
   colour order: a 12px rounded swatch in the same colour (`data-dv`) and the series name in `text-secondary`. It may be an
   inline row or a table that also carries the value and share (use the table when exact values matter). A single-series
   chart needs no legend: its title names the series. A chart marked `data-chart="name"` with two or more colours must have
   an element `data-legend="name"` holding a swatch for each; the validator fails the page otherwise.
7. **Contrast is accepted below 3:1 on light, so the legend is what identifies a series.** The 80% swatches measure 1.45 to
   2.41 against the light surface (all pass on dark). The design owner accepted this on 2026-12-11 on the condition of rules
   5 and 6: the legend names every series, and the stroke separates neighbours. Text never takes a series colour: labels,
   values and legends stay in `text-primary` and `text-secondary`.

## Marks

Thin bars with a rounded data end, like the reference page: a column stack is 70% of its slot (max 56px) with `rounded-t-lg`
and `overflow-hidden`, a row stack is `h-8 rounded-lg overflow-hidden`. A column's height is the day's total relative to the
largest, a segment's size its share. Axis and baseline are `border-tertiary`. Give each segment a `title` ("Strong: $7.50")
for hover, and the chart `role="img"` with an `aria-label`.

## Using the colours in a prototype

Colours are never written as hex. The generated `kit-dataviz` block (a `<!-- kit-dataviz -->` marker after `<!-- kit-theme -->`
in a template, or `kit-lookup.mjs dataviz block` pasted into `<head>`) defines them; markup names them:

```html
<div data-chart="spend-by-model" role="img" aria-label="Spend by model tier, last 7 days">
  <div data-dv-stack="v" class="flex flex-col overflow-hidden rounded-t-lg" style="width: 70%; height: 62%">
    <div data-dv="yellow-lime" title="Medium: $3.20" style="height: 35%"></div>
    <div data-dv="teal-tide" title="Strong: $5.80" style="height: 65%"></div>
  </div>
</div>
<ul data-legend="spend-by-model" class="flex flex-wrap items-center gap-x-4 gap-y-2 list-none">
  <li class="flex items-center gap-2"><span data-dv="teal-tide" class="size-3 shrink-0 rounded"></span><span class="dial-tiny-text text-secondary">Strong</span></li>
  <li class="flex items-center gap-2"><span data-dv="yellow-lime" class="size-3 shrink-0 rounded"></span><span class="dial-tiny-text text-secondary">Medium</span></li>
</ul>
```

`validate-html.mjs` fails: `data-dv` without the block, an edited block, a `data-dv` that isn't a palette name, a chart with
two or more series and no `data-legend`, a legend that misses one of the chart's colours, and any raw hex.

In a React project the same palette, order and legend rules apply. The block and the validator checks are for prototypes;
`kit-lookup.mjs dataviz g1` prints the hex values to put in one constants file of the project (apply them at 80% opacity).
The vibecode validator does not check charts yet.

## The palette

Groups in priority order. Hex values are the full colour; draw them at 80% opacity (the block does). Generated by
`kit-lookup.mjs dataviz table`; don't edit by hand.

<!-- dataviz-table:start -->
**Group 1** — Bars by model, key and usage

| # | Colour | Hex | `data-dv` |
|---|---|---|---|
| 1 | **Teal-Tide** | `#13B4AC` | `teal-tide` |
| 2 | **Yellow-Lime** | `#B8C94A` | `yellow-lime` |
| 3 | **Blue-Lagoon** | `#41C0EA` | `blue-lagoon` |
| 4 | **Orange-Ember** | `#E08C3F` | `orange-ember` |
| 5 | **Violet-Mist** | `#C39DFF` | `violet-mist` |
| 6 | Green-Meadow | `#4DC87A` | `green-meadow` |
| 7 | Orange-Coral | `#E5764A` | `orange-coral` |
| 8 | Blue-Sky | `#82D6F7` | `blue-sky` |
| 9 | Orange-Gold | `#D9A638` | `orange-gold` |
| 10 | Violet-Bloom | `#AC75FF` | `violet-bloom` |
| 11 | Green-Forest | `#67A455` | `green-forest` |
| 12 | Red-Bloom | `#E269A4` | `red-bloom` |
| 13 | Teal-Aqua | `#4EC5C5` | `teal-aqua` |
| 14 | Orange-Peach | `#FFBD66` | `orange-peach` |

**Group 2** — Bars by budget and usage type (and any breakdown not named in another group)

| # | Colour | Hex | `data-dv` |
|---|---|---|---|
| 1 | **Green-Forest** | `#67A455` | `green-forest` |
| 2 | **Orange-Coral** | `#E5764A` | `orange-coral` |
| 3 | **Teal-Aqua** | `#4EC5C5` | `teal-aqua` |
| 4 | **Orange-Gold** | `#D9A638` | `orange-gold` |
| 5 | **Red-Bloom** | `#E269A4` | `red-bloom` |
| 6 | Blue-Lagoon | `#41C0EA` | `blue-lagoon` |
| 7 | Orange-Peach | `#FFBD66` | `orange-peach` |
| 8 | Teal-Tide | `#13B4AC` | `teal-tide` |
| 9 | Orange-Ember | `#E08C3F` | `orange-ember` |
| 10 | Violet-Mist | `#C39DFF` | `violet-mist` |
| 11 | Green-Meadow | `#4DC87A` | `green-meadow` |
| 12 | Violet-Bloom | `#AC75FF` | `violet-bloom` |
| 13 | Yellow-Lime | `#B8C94A` | `yellow-lime` |
| 14 | Blue-Sky | `#82D6F7` | `blue-sky` |

**Group 3** — Bars by harness

| # | Colour | Hex | `data-dv` |
|---|---|---|---|
| 1 | **Green-Meadow** | `#4DC87A` | `green-meadow` |
| 2 | **Red-Bloom** | `#E269A4` | `red-bloom` |
| 3 | **Blue-Sky** | `#82D6F7` | `blue-sky` |
| 4 | **Orange-Peach** | `#FFBD66` | `orange-peach` |
| 5 | **Violet-Bloom** | `#AC75FF` | `violet-bloom` |
| 6 | Teal-Tide | `#13B4AC` | `teal-tide` |
| 7 | Orange-Gold | `#D9A638` | `orange-gold` |
| 8 | Blue-Lagoon | `#41C0EA` | `blue-lagoon` |
| 9 | Orange-Coral | `#E5764A` | `orange-coral` |
| 10 | Yellow-Lime | `#B8C94A` | `yellow-lime` |
| 11 | Teal-Aqua | `#4EC5C5` | `teal-aqua` |
| 12 | Orange-Ember | `#E08C3F` | `orange-ember` |
| 13 | Green-Forest | `#67A455` | `green-forest` |
| 14 | Violet-Mist | `#C39DFF` | `violet-mist` |
<!-- dataviz-table:end -->

`other` (`#ACB3C3`) is the grey for "Other" and is in no group.

## Known limits of the palette

From the review of the palette against the colour-blindness and contrast checks of the `dataviz` skill (the groups were
not changed because of them):

- **Group 2's first two colours** (Green-Forest, Orange-Coral) are hard to tell apart with red-green colour blindness
  (simulated difference 3.3 to 3.8; the target is 8). When both are in a chart the legend and the stroke carry the
  identity: keep both.
- Smaller pairs: Group 1 positions 6 and 7 (Green-Meadow, Orange-Coral), Group 3 positions 12 and 13 (Orange-Ember,
  Green-Forest). They are past the first five and rarely drawn together.
- Several colours are pastel (Blue-Sky, Teal-Aqua, Orange-Peach, Yellow-Lime): another reason the legend is mandatory.
