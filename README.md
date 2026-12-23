# ngvz

Data visualizations built with and for Angular.

Angular templates, bindings and directives draw the SVG. D3 only does the math: scales, layouts and shapes.

**[Documentation and live examples](https://manbearwiz.github.io/ngvz/)**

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
  template: '<ngvz-pie width="400" height="400" [data]="data" />',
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

The directives and pipes that the charts are made of, such as `[ngvz-axis]`, `[ngvzTransform]` and `[ngvzFillOrdinal]`, are exported too, so you can build your own.

## Contributing

See [CONTRIBUTING.md](https://github.com/manbearwiz/ngvz/blob/master/CONTRIBUTING.md).
