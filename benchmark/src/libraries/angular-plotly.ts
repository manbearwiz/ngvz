import { Component, computed, importProvidersFrom, input } from '@angular/core';
import { PlotlyModule } from 'angular-plotly.js';
import * as Plotly from 'plotly.js-basic-dist-min';
import { Data } from '../data';

export const providers = [importProvidersFrom(PlotlyModule.forRoot(Plotly))];

// Its own type is `any`.
type Trace = Record<string, unknown>;

// `scatter` draws SVG. Plotly can also draw points with WebGL, which its basic bundle leaves out.
export function convert(data: Data): { type: Data['type']; traces: Trace[] } {
  switch (data.type) {
    case 'line': {
      const x = data.rows.map((_, i) => i);
      return {
        type: data.type,
        traces: data.names.map((name, i) => ({
          type: 'scatter',
          mode: 'lines',
          line: { width: 1.5 },
          name,
          x,
          y: data.rows.map((row) => row[i]),
        })),
      };
    }
    case 'bar':
      return {
        type: data.type,
        traces: [
          {
            type: 'bar',
            x: data.items.map(({ name }) => name),
            y: data.items.map(({ value }) => value),
          },
        ],
      };
    case 'scatter':
      return {
        type: data.type,
        traces: [
          {
            type: 'scatter',
            mode: 'markers',
            marker: { size: 8 },
            x: data.points.map(({ x }) => x),
            y: data.points.map(({ y }) => y),
          },
        ],
      };
  }
}

@Component({
  selector: 'app-chart',
  imports: [PlotlyModule],
  template: `
    <plotly-plot
      [data]="chart().traces"
      [layout]="layout()"
      [config]="config"
      [innerStyle]="size"
    />
  `,
})
export class Chart {
  readonly chart = input.required<ReturnType<typeof convert>>();

  protected readonly config = { displayModeBar: false };
  protected readonly size = { width: '100%', height: '100%' };
  private readonly type = computed(() => this.chart().type);
  // One per chart, because Plotly writes to it.
  protected readonly layout = computed(() => ({
    autosize: true,
    margin: { l: 40, r: 10, t: 30, b: 30 },
    showlegend: this.type() === 'line',
    legend: { orientation: 'h', y: 1.1 },
    hovermode: this.type() === 'line' ? 'x unified' : 'closest',
  }));
}
