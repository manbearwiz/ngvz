import { Component, input } from '@angular/core';
import {
  BarController,
  BarElement,
  CategoryScale,
  ChartConfiguration,
  ChartOptions,
  Legend,
  LineController,
  LineElement,
  LinearScale,
  PointElement,
  ScatterController,
  Tooltip,
} from 'chart.js';
import { BaseChartDirective, provideCharts } from 'ng2-charts';
import { Data } from '../data';

export const providers = [
  provideCharts({
    registerables: [
      BarController,
      BarElement,
      CategoryScale,
      Legend,
      LineController,
      LineElement,
      LinearScale,
      PointElement,
      ScatterController,
      Tooltip,
    ],
  }),
];

const COLORS = ['#4e79a7', '#f28e2b', '#59a14f', '#e15759', '#b07aa1'];

const options: ChartOptions = {
  animation: false,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
};
// Without parsing and sorting, as its documentation recommends for performance.
const lineOptions: ChartOptions = {
  ...options,
  parsing: false,
  normalized: true,
  elements: { point: { radius: 0 }, line: { borderWidth: 1.5 } },
  interaction: { mode: 'index', intersect: false },
  plugins: { legend: { display: true } },
  scales: { x: { type: 'linear' } },
};
// Without parsing, it would expect sorted points, and only show the range from the first to the last.
const scatterOptions: ChartOptions = {
  ...options,
  elements: { point: { radius: 4 } },
};

export function convert(data: Data): ChartConfiguration {
  switch (data.type) {
    case 'line':
      return {
        type: data.type,
        options: lineOptions,
        data: {
          datasets: data.names.map((label, i) => ({
            label,
            borderColor: COLORS[i],
            data: data.rows.map((row, x) => ({ x, y: row[i] })),
          })),
        },
      };
    case 'bar':
      return {
        type: data.type,
        options,
        data: {
          labels: data.items.map(({ name }) => name),
          datasets: [{ backgroundColor: COLORS[0], data: data.items.map(({ value }) => value) }],
        },
      };
    case 'scatter':
      return {
        type: data.type,
        options: scatterOptions,
        data: { datasets: [{ backgroundColor: COLORS[0], data: data.points }] },
      };
  }
}

@Component({
  selector: 'app-chart',
  imports: [BaseChartDirective],
  template: `
    <canvas
      baseChart
      [type]="chart().type"
      [options]="chart().options"
      [data]="chart().data"
    ></canvas>
  `,
})
export class Chart {
  readonly chart = input.required<ChartConfiguration>();
}
