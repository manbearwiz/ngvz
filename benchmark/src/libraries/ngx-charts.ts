import { Component, input } from '@angular/core';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { BarChartModule, BubbleChartModule, LineChartModule } from '@swimlane/ngx-charts';
import { Data } from '../data';

export const providers = [provideNoopAnimations()];

export function convert(data: Data) {
  switch (data.type) {
    case 'line':
      return {
        type: data.type,
        results: data.names.map((name, i) => ({
          name,
          series: data.rows.map((row, x) => ({ name: x, value: row[i] })),
        })),
      };
    case 'bar':
      return { type: data.type, results: data.items };
    case 'scatter':
      return {
        type: data.type,
        results: [{ name: 'A', series: data.points.map((p, i) => ({ name: `${i}`, ...p, r: 1 })) }],
      };
  }
}

@Component({
  selector: 'app-chart',
  imports: [BarChartModule, BubbleChartModule, LineChartModule],
  // It has no scatter plot. A bubble chart with bubbles of the same size looks like one.
  template: `
    @let c = chart();
    @switch (c.type) {
      @case ('line') {
        <ngx-charts-line-chart
          [results]="c.results"
          [animations]="false"
          [autoScale]="true"
          [legend]="true"
          [xAxis]="true"
          [yAxis]="true"
        />
      }
      @case ('bar') {
        <ngx-charts-bar-vertical
          [results]="c.results"
          [animations]="false"
          [xAxis]="true"
          [yAxis]="true"
        />
      }
      @case ('scatter') {
        <ngx-charts-bubble-chart
          [results]="c.results"
          [animations]="false"
          [minRadius]="4"
          [maxRadius]="4"
          [xAxis]="true"
          [yAxis]="true"
        />
      }
    }
  `,
})
export class Chart {
  readonly chart = input.required<ReturnType<typeof convert>>();
}
