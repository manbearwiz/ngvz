import { Component, input } from '@angular/core';
import {
  VisAxisModule,
  VisBulletLegendModule,
  VisCrosshairModule,
  VisGroupedBarModule,
  VisLineModule,
  VisScatterModule,
  VisTooltipModule,
  VisXYContainerModule,
} from '@unovis/angular';
import { GroupedBar } from '@unovis/ts/components/grouped-bar';
import { Scatter } from '@unovis/ts/components/scatter';
import { CurveType } from '@unovis/ts/types/curve';
import { Data } from '../data';

export const providers = [];

interface Row {
  x: number;
  values: number[];
}
interface Item {
  name: string;
  value: number;
}
interface Point {
  x: number;
  y: number;
}

export function convert(data: Data) {
  switch (data.type) {
    case 'line':
      return {
        type: data.type,
        data: data.rows.map((values, x): Row => ({ x, values })),
        y: data.names.map((_, i) => (row: Row) => row.values[i]),
        legend: data.names.map((name) => ({ name })),
        template: (row: Row) =>
          `${row.x}<br>${data.names.map((name, i) => `${name}: ${row.values[i]}`).join('<br>')}`,
      };
    case 'bar':
      return {
        type: data.type,
        data: data.items,
        format: (i: number | Date) => data.items[Number(i)]?.name ?? '',
      };
    case 'scatter':
      return { type: data.type, data: data.points };
  }
}

@Component({
  selector: 'app-chart',
  imports: [
    VisAxisModule,
    VisBulletLegendModule,
    VisCrosshairModule,
    VisGroupedBarModule,
    VisLineModule,
    VisScatterModule,
    VisTooltipModule,
    VisXYContainerModule,
  ],
  styles: `
    :host {
      display: inline-flex !important;
      flex-direction: column;
    }
    vis-xy-container {
      flex: 1;
      min-height: 0;
    }
  `,
  // All data goes through the container, so that it draws once.
  template: `
    @let c = chart();
    @switch (c.type) {
      @case ('line') {
        <vis-bullet-legend [items]="c.legend" />
        <vis-xy-container [data]="c.data" [duration]="0">
          <vis-line [x]="x" [y]="c.y" [lineWidth]="1.5" [curveType]="linear" />
          <vis-axis type="x" />
          <vis-axis type="y" />
          <vis-crosshair [template]="c.template" />
          <vis-tooltip />
        </vis-xy-container>
      }
      @case ('bar') {
        <vis-xy-container [data]="c.data" [duration]="0">
          <vis-grouped-bar [x]="index" [y]="value" />
          <vis-axis type="x" [tickFormat]="c.format" />
          <vis-axis type="y" />
          <vis-tooltip [triggers]="barTooltip" />
        </vis-xy-container>
      }
      @case ('scatter') {
        <vis-xy-container [data]="c.data" [duration]="0">
          <vis-scatter [x]="x" [y]="y" [size]="8" />
          <vis-axis type="x" />
          <vis-axis type="y" />
          <vis-tooltip [triggers]="pointTooltip" />
        </vis-xy-container>
      }
    }
  `,
})
export class Chart {
  readonly chart = input.required<ReturnType<typeof convert>>();

  // The same functions every time, because it draws again when they change.
  protected readonly linear = CurveType.Linear;
  protected readonly x = (point: { x: number }) => point.x;
  protected readonly y = (point: Point) => point.y;
  protected readonly index = (_: Item, i: number) => i;
  protected readonly value = (item: Item) => item.value;
  protected readonly barTooltip = {
    [GroupedBar.selectors.bar]: ({ name, value }: Item) => `${name}: ${value}`,
  };
  protected readonly pointTooltip = {
    [Scatter.selectors.point]: ({ x, y }: Point) => `${x}, ${y}`,
  };
}
