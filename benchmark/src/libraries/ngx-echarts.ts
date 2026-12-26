import { Component, computed, input, linkedSignal } from '@angular/core';
import { BarChart, LineChart, ScatterChart } from 'echarts/charts';
import { GridComponent, LegendComponent, TooltipComponent } from 'echarts/components';
import * as echarts from 'echarts/core';
import type { EChartsCoreOption } from 'echarts/core';
import { CanvasRenderer } from 'echarts/renderers';
import { NgxEchartsDirective, provideEchartsCore } from 'ngx-echarts';
import { Data } from '../data';

echarts.use([
  BarChart,
  CanvasRenderer,
  GridComponent,
  LegendComponent,
  LineChart,
  ScatterChart,
  TooltipComponent,
]);

export const providers = [provideEchartsCore({ echarts })];

const grid = { left: 40, right: 10, top: 30, bottom: 30 };

type Input = EChartsCoreOption & { series: { data: unknown; [option: string]: unknown }[] };

export function convert(data: Data): Input {
  switch (data.type) {
    case 'line':
      return {
        animation: false,
        grid,
        legend: { top: 0 },
        tooltip: { trigger: 'axis' },
        xAxis: { type: 'value', max: 'dataMax' },
        yAxis: { type: 'value', scale: true },
        series: data.names.map((name, i) => ({
          type: 'line',
          name,
          showSymbol: false,
          lineStyle: { width: 1.5 },
          data: data.rows.map((row, x) => [x, row[i]]),
        })),
      };
    case 'bar':
      return {
        animation: false,
        grid,
        tooltip: {},
        xAxis: { type: 'category', data: data.items.map(({ name }) => name) },
        yAxis: { type: 'value' },
        series: [{ type: 'bar', data: data.items.map(({ value }) => value) }],
      };
    case 'scatter':
      return {
        animation: false,
        grid,
        tooltip: {},
        xAxis: { type: 'value' },
        yAxis: { type: 'value' },
        series: [
          {
            type: 'scatter',
            symbolSize: 8,
            // By default, it spreads more than 3,000 points over several frames, and an update in
            // between would cancel the rest of them.
            progressive: 0,
            data: data.points.map(({ x, y }) => [x, y]),
          },
        ],
      };
  }
}

@Component({
  selector: 'app-chart',
  imports: [NgxEchartsDirective],
  styles: `
    div {
      height: 100%;
    }
  `,
  // The type of `merge` leaves out null, which is its default.
  template: `<div echarts [options]="first()" [merge]="$any(update())"></div>`,
})
export class Chart {
  readonly chart = input.required<Input>();

  // After the first time, only the data is replaced, which is faster than all of the options.
  protected readonly first = linkedSignal<Input, Input>({
    source: this.chart,
    computation: (chart, previous) => previous?.value ?? chart,
  });
  protected readonly update = computed(() =>
    this.chart() === this.first()
      ? null
      : { series: this.chart().series.map(({ data }) => ({ data })) },
  );
}
