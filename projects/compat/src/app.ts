import { Component } from '@angular/core';
import * as ngvz from 'ngvz';

/** Renders every chart of the library. */
@Component({
  selector: 'app-root',
  imports: [
    ngvz.BubbleComponent,
    ngvz.ChordComponent,
    ngvz.ForceDirectedComponent,
    ngvz.GroupedBarComponent,
    ngvz.HistogramComponent,
    ngvz.PieComponent,
    ngvz.RadialTreeComponent,
    ngvz.ScatterComponent,
    ngvz.StackedBarComponent,
    ngvz.SunburstComponent,
    ngvz.TreemapComponent,
  ],
  template: `
    <ngvz-bubble width="400" height="300" [nodes]="items" />
    <ngvz-chord width="400" height="300" [data]="matrix" />
    <ngvz-force-directed
      width="400"
      height="300"
      [nodes]="nodes"
      [links]="links"
      [animate]="false"
    />
    <ngvz-grouped-bar width="400" height="300" [data]="bars" />
    <ngvz-histogram width="400" height="300" [data]="[1, 2, 2, 3]" />
    <ngvz-pie width="400" height="300" [data]="items" />
    <ngvz-radial-tree width="400" height="300" [data]="paths" />
    <ngvz-scatter width="400" height="300" [data]="points" />
    <ngvz-stacked-bar width="400" height="300" [data]="bars" />
    <ngvz-sunburst width="400" height="300" [data]="tree" />
    <ngvz-treemap width="400" height="300" [nodes]="tree" />
  `,
})
export class App {
  readonly items = [
    { id: 'a', value: 1 },
    { id: 'b', value: 2 },
  ];
  readonly matrix = [
    [1, 2],
    [3, 4],
  ];
  readonly nodes = [
    { id: 'a', group: 1 },
    { id: 'b', group: 2 },
  ];
  readonly links = [{ source: 'a', target: 'b' }];
  readonly bars: ngvz.BarDatum[] = [
    {
      name: 'A',
      values: new Map([
        ['x', 1],
        ['y', 2],
      ]),
    },
  ];
  readonly paths = [{ id: 'root' }, { id: 'root.a' }, { id: 'root.b' }];
  readonly points = [
    { x: 1, y: 2 },
    { x: 3, y: 4 },
  ];
  readonly tree: ngvz.TreeNode = { name: 'root', children: [{ name: 'a', size: 1 }] };
}
