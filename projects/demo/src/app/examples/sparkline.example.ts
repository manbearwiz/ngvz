import { DecimalPipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, computed } from '@angular/core';
import { ScaleLinear, scaleLinear } from 'd3-scale';
import { line } from 'd3-shape';
import { PlotComponent } from 'ngvz';

type Linear = ScaleLinear<number, number>;

/** Monthly unemployment rate of four US metropolitan areas, in percent. */
@Component({
  selector: 'app-sparkline-example',
  imports: [DecimalPipe, PlotComponent],
  template: `
    <table>
      <tr>
        <th>Metro</th>
        <th>2000 to 2013</th>
        <th>Latest</th>
      </tr>
      @for (metro of metros(); track metro.name) {
        <tr>
          <td>{{ metro.name }}</td>
          <td>
            <svg ngvzPlot #plot="ngvzPlot" [xScale]="months()" [yScale]="percent">
              <path [attr.d]="path(plot, metro.rates)" />
              <circle r="3" [attr.cx]="plot.width()" [attr.cy]="plot.y(metro.latest)" />
            </svg>
          </td>
          <td>{{ metro.latest | number: '1.1' }}%</td>
        </tr>
      }
    </table>
  `,
  styles: `
    table {
      width: 100%;
      border-collapse: collapse;
    }

    th,
    td {
      padding: 0.25rem 0.5rem;
      border-bottom: 1px solid color-mix(in srgb, currentColor 15%, transparent);
      text-align: start;
    }

    svg {
      height: 2.5rem;
      padding: 4px;
      color: light-dark(#3178cb, #6aa4ea);
    }

    path {
      fill: none;
      stroke: currentColor;
      stroke-width: 1.5;
    }
  `,
})
export class SparklineExample {
  private readonly data = httpResource<Record<string, string | number>[]>(
    () => 'data/metro-unemployment.json',
    { defaultValue: [] },
  );

  readonly metros = computed(() => {
    const months = this.data.value();
    return Object.keys(months[0] ?? {})
      .filter((key) => key !== 'date')
      .map((name) => {
        const rates = months.map((month) => Number(month[name]));
        return { name, rates, latest: rates[rates.length - 1] };
      });
  });

  readonly months = computed(() => scaleLinear().domain([0, this.data.value().length - 1]));
  // The same for all rows, to compare them.
  readonly percent = scaleLinear().domain([0, 18]);

  path(plot: PlotComponent<Linear, Linear>, rates: number[]): string | null {
    return line<number>(
      (_, month) => plot.x(month),
      (rate) => plot.y(rate),
    )(rates);
  }
}
