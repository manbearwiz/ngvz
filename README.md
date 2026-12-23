# ngvz

Data visualizations built with and for Angular.

You make charts like the rest of your app: Angular templates draw the marks, HTML does the layout, and CSS the styling. D3 only does the math: scales, layouts and shapes.

**[Documentation and live examples](https://manbearwiz.github.io/ngvz/)**

New here? Open a chart in the [studio](https://manbearwiz.github.io/ngvz/#/charts/pie), change it by clicking or by editing its HTML and CSS, and copy the code to your app.

## Install

```bash
npm install ngvz
```

ngvz supports Angular 21 and 22. All components are standalone, and work with and without zone.js.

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
| Bubble               | `BubbleComponent`        | `ngvz-bubble`         |
| Chord                | `ChordComponent`         | `ngvz-chord`          |
| Force-directed graph | `ForceDirectedComponent` | `ngvz-force-directed` |
| Grouped bar          | `GroupedBarComponent`    | `ngvz-grouped-bar`    |
| Histogram            | `HistogramComponent`     | `ngvz-histogram`      |
| Line                 | `LineComponent`          | `ngvz-line`           |
| Pie                  | `PieComponent`           | `ngvz-pie`            |
| Radial tree          | `RadialTreeComponent`    | `ngvz-radial-tree`    |
| Scatter              | `ScatterComponent`       | `ngvz-scatter`        |
| Stacked bar          | `StackedBarComponent`    | `ngvz-stacked-bar`    |
| Sunburst             | `SunburstComponent`      | `ngvz-sunburst`       |
| Treemap              | `TreemapComponent`       | `ngvz-treemap`        |

## Customize

Templates replace the marks, labels, tooltips and axis ticks of a chart. They get the type of your data from a reference to the chart:

```html
<ngvz-pie #pie [data]="data" (markClick)="open($event.datum)">
  <svg:path *ngvzMark="let slice of pie" [attr.d]="slice.path" [style.fill]="slice.color" />
  <ng-container *ngvzLabel="let slice of pie">{{ slice.datum.id }}</ng-container>
  <p *ngvzTooltip="let slice of pie">{{ slice.share | percent }}</p>
</ngvz-pie>
```

| Directive                     | Replaces                                                                | Import                                        |
| ----------------------------- | ----------------------------------------------------------------------- | --------------------------------------------- |
| `*ngvzMark`                   | The shape of a mark. The outermost SVG element needs the prefix `svg:`. | `NgvzMarkDirective`                           |
| `*ngvzLabel`                  | The text of a label.                                                    | `NgvzLabelDirective`                          |
| `*ngvzTooltip`                | The browser's own tooltip, with HTML.                                   | `NgvzTooltipDirective`                        |
| `*ngvzXTick` and `*ngvzYTick` | The text of the axis ticks.                                             | `NgvzXTickDirective` and `NgvzYTickDirective` |

All charts also have the outputs `markClick` and `markHover`. The documentation has examples of them for every chart, which you can edit in the page.

Any other content is drawn in the plot, with the scales of the chart:

```html
<ngvz-line #line [data]="data">
  <svg:line class="target" [attr.x2]="line.width()" [attr.y1]="line.y(5)" [attr.y2]="line.y(5)" />
</ngvz-line>
```

## Style

The size, font and colors of a chart are CSS. By default, a chart is as wide as its container.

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

| Custom property             | Sets                                                                    |
| --------------------------- | ----------------------------------------------------------------------- |
| `--ngvz-color-1`, `-2`, ... | The colors of the marks, in the order their keys appear in the data.    |
| `--ngvz-padding`            | The space around the plotting area, for the axes and labels.            |
| `--ngvz-background`         | Lines between marks and the tooltip. Match the background of the chart. |
| `--ngvz-mark-text`          | The text inside of marks.                                               |

The default colors follow the [`color-scheme`](https://developer.mozilla.org/en-US/docs/Web/CSS/color-scheme) of the page.

## Build your own

All charts are made of parts that you can use too. A plot fits plain D3 scales to its size, and the rest is your own template:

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

The documentation has [more charts made this way](https://manbearwiz.github.io/ngvz/#/charts/solar-system) under "Made of parts", such as a bar chart, a heatmap, sparklines in a table and a zoomable icicle.

## Contributing

See [CONTRIBUTING.md](https://github.com/manbearwiz/ngvz/blob/master/CONTRIBUTING.md).
