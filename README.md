# ngvz

Angular data visualizations built from templates, CSS, and D3 math.

Build visualizations like the rest of your Angular app. Templates draw marks, HTML handles layout, CSS handles styling, and D3 only does the math: scales, shapes, and layouts. No config objects or imperative update methods.

**[Documentation and live examples](https://manbearwiz.github.io/ngvz/)**

New here? Open a chart in the [studio](https://manbearwiz.github.io/ngvz/#/charts/pie), tweak it with controls or edit its HTML and CSS live, and copy the standalone component.

## Install

```bash
npm install ngvz
```

Supports Angular 21 and 22. Standalone, signal-based, tree-shakeable, and zoneless-ready.

## Usage

```ts
import { Component } from '@angular/core';
import { PieComponent } from 'ngvz';

@Component({
  selector: 'app-root',
  imports: [PieComponent],
  template: '<ngvz-pie [data]="data" />',
})
export class App {
  readonly data = [
    { id: 'Apples', value: 12 },
    { id: 'Pears', value: 7 },
  ];
}
```

| Chart                | Component                | Selector              |
| -------------------- | ------------------------ | --------------------- |
| Area                 | `AreaComponent`          | `ngvz-area`           |
| Bar                  | `BarComponent`           | `ngvz-bar`            |
| Bubble               | `BubbleComponent`        | `ngvz-bubble`         |
| Chord                | `ChordComponent`         | `ngvz-chord`          |
| Force-directed graph | `ForceDirectedComponent` | `ngvz-force-directed` |
| Grouped bar          | `GroupedBarComponent`    | `ngvz-grouped-bar`    |
| Histogram            | `HistogramComponent`     | `ngvz-histogram`      |
| Line                 | `LineComponent`          | `ngvz-line`           |
| Pie                  | `PieComponent`           | `ngvz-pie`            |
| Radar                | `RadarComponent`         | `ngvz-radar`          |
| Radial tree          | `RadialTreeComponent`    | `ngvz-radial-tree`    |
| Scatter              | `ScatterComponent`       | `ngvz-scatter`        |
| Stacked bar          | `StackedBarComponent`    | `ngvz-stacked-bar`    |
| Sunburst             | `SunburstComponent`      | `ngvz-sunburst`       |
| Treemap              | `TreemapComponent`       | `ngvz-treemap`        |

## Customize

Slot directives replace a chart’s marks, labels, tooltips, or axis ticks. They infer your data’s exact types from a template ref (`#pie`):

```html
<ngvz-pie #pie [data]="data" (markClick)="open($event.datum)">
  <svg:path *ngvzMark="let slice of pie" [attr.d]="slice.path" [style.fill]="slice.color" />
  <ng-container *ngvzLabel="let slice of pie">{{ slice.datum.id }}</ng-container>
  <p *ngvzTooltip="let slice of pie">{{ slice.share | percent }}</p>
</ngvz-pie>
```

| Directive                     | Replaces                                                          | Import                                        |
| ----------------------------- | ----------------------------------------------------------------- | --------------------------------------------- |
| `*ngvzMark`                   | Replaces the mark shape. Prefix the root SVG element with `svg:`. | `NgvzMarkDirective`                           |
| `*ngvzLabel`                  | Replaces the mark label text.                                     | `NgvzLabelDirective`                          |
| `*ngvzTooltip`                | Replaces the native tooltip with custom HTML.                     | `NgvzTooltipDirective`                        |
| `*ngvzCrosshair`              | Replaces the text of the crosshair on lines and areas.            | `NgvzCrosshairDirective`                      |
| `*ngvzXTick` and `*ngvzYTick` | Replaces axis tick labels.                                        | `NgvzXTickDirective` and `NgvzYTickDirective` |

Every component emits `markClick` and `markHover`. Open any example in the [studio](https://manbearwiz.github.io/ngvz/#/charts/pie) to edit it live.

Line and area charts can show every series at the pointer. Add `crosshair` for the default look, or `*ngvzCrosshair` for HTML of your own:

```html
<ngvz-line [data]="data" crosshair />

<ngvz-line #line [data]="data">
  <div *ngvzCrosshair="let at of line">
    <strong>{{ at.datum.x | date }}</strong>
    @for (point of at.points; track point.series) {
    <div>{{ point.series }}: {{ point.value }}</div>
    }
  </div>
</ngvz-line>
```

Extra SVG children render inside the plot using the chart’s live scales (`x()`, `y()`, `width()`, `height()`):

```html
<ngvz-line #line [data]="data">
  <svg:line class="target" [attr.x2]="line.width()" [attr.y1]="line.y(5)" [attr.y2]="line.y(5)" />
</ngvz-line>
```

## Axis ranges

Axes fit the data. Set an end to keep it the same while data changes, or in charts next to each other. The ends you leave out still fit the data:

```html
<ngvz-line [data]="cpu()" [xMin]="start" [xMax]="end" yMin="0" yMax="100" />
<ngvz-bar [data]="scores()" max="10" />
```

Line, area, and scatter charts take `xMin`, `xMax`, `yMin`, and `yMax`. Bar, grouped bar, stacked bar, and histogram charts take `min` and `max`, for their values. The axis of bars and areas always includes zero.

## Style

Size, typography, and colors are standard CSS. Components fill their container width and resize automatically via `ResizeObserver`.

```css
:root {
  --ngvz-color-1: #4e79a7;
  --ngvz-color-2: #f28e2b;
}

ngvz-line {
  height: 20rem;
  color: gray; /* axes, legend and labels */
}
```

| Custom property             | Sets                                                                              |
| --------------------------- | --------------------------------------------------------------------------------- |
| `--ngvz-color-1`, `-2`, ... | Series colors, assigned by first key seen. Adjacent defaults are colorblind-safe. |
| `--ngvz-padding`            | Space around the plot area for axes and labels.                                   |
| `--ngvz-background`         | Tooltip background and gap strokes between marks. Match your surface color.       |
| `--ngvz-mark-text`          | Label color rendered inside marks.                                                |

Default colors adapt to the page’s [`color-scheme`](https://developer.mozilla.org/en-US/docs/Web/CSS/color-scheme) via `light-dark()`.

## Build your own

Every component uses the same public building blocks. Give `svg[ngvzPlot]` plain D3 scales with only a domain. It fits them to its CSS size, and you render the rest:

```html
<svg ngvzPlot #plot="ngvzPlot" [xScale]="age" [yScale]="score">
  <g ngvzAxis="bottom"></g>
  <g ngvzAxis="left"></g>
  @for (player of players(); track player.id) {
  <circle
    r="4"
    [attr.cx]="plot.x(player.age)"
    [attr.cy]="plot.y(player.score)"
    [style.fill]="player.team | ngvzColor"
    (mouseenter)="hovered.set(player)"
    (mouseleave)="hovered.set(null)"
  />
  }
</svg>

<ngvz-legend [keys]="teams()" />
@if (hovered(); as player) {
<ngvz-tooltip>{{ player.name }}</ngvz-tooltip>
}
```

```ts
readonly age = scaleLinear().domain([18, 40]);
readonly score = scaleLinear().domain([0, 100]);
```

Lines and areas take the same values as the scales, so there is no path to compute. Like any SVG path, a line needs `fill: none` in your CSS. `plot.pointer()` works the other way. It has the values under the pointer, or `null` while the pointer is elsewhere:

```html
<svg ngvzPlot #plot="ngvzPlot" [xScale]="time" [yScale]="price">
  <path [ngvzArea]="range()" />
  <path class="line" [ngvzLine]="prices()" [curve]="curve" />
  @if (plot.pointer(); as at) {
  <line [attr.x1]="plot.x(at.x)" [attr.x2]="plot.x(at.x)" [attr.y2]="plot.height()" />
  }
</svg>
```

```ts
readonly prices = signal([{ x: new Date(2026, 0, 1), y: 12 }, { x: new Date(2026, 0, 2), y: 15 }]);
readonly range = signal([{ x: new Date(2026, 0, 1), y0: 10, y1: 13 }, { x: new Date(2026, 0, 2), y0: 12, y1: 17 }]);
```

To get the values for a click or while dragging, pass the event to `plot.valueAt($event)`.

Browse [16 more custom examples](https://manbearwiz.github.io/ngvz/#/charts/solar-system) in the studio: bar chart race, draggable line, activity rings, ridgeline plot, bump chart, calendar heatmap, candlestick chart, heatmap, table sparklines, box plot, beeswarm, lollipop, zoomable icicle, solar system, daylight, and carbon dioxide.

## Performance

ngvz is measured against five other chart libraries for Angular each time the docs site is deployed. See the [results](https://manbearwiz.github.io/ngvz/#/performance), and the [code](https://github.com/manbearwiz/ngvz/tree/main/benchmark) behind them.

Every mark is an SVG element, except in scatter plots with more than 500 points. Those are drawn as a few paths, which keeps up with libraries that draw on a canvas, even with 10,000 points. They look the same, and tooltips, `(markClick)` and `(markHover)` still work, but screen readers don’t find each point. Change the number with `batchThreshold`, or set it to `Infinity` to always have elements:

```html
<ngvz-scatter [data]="data" batchThreshold="Infinity" />
```

Provide it to change the default for the whole app, or a part of it:

```ts
import { SCATTER_BATCH_THRESHOLD } from 'ngvz';

providers: [{ provide: SCATTER_BATCH_THRESHOLD, useValue: 2000 }];
```

Points with `*ngvzMark`, `*ngvzLabel` or another `symbolType` are always elements. With many thousands of those, a library that draws on a canvas is the better choice.

## Contributing

See [CONTRIBUTING.md](https://github.com/manbearwiz/ngvz/blob/main/CONTRIBUTING.md).
