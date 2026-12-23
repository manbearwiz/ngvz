import { Component } from '@angular/core';
import { quantileSorted } from 'd3-array';
import { scaleBand, scaleLinear } from 'd3-scale';
import { AxisComponent, PlotComponent } from 'ngvz';

/** Response times of servers in milliseconds, with the median and the quartiles as a box. */
@Component({
  selector: 'app-box-plot-example',
  imports: [AxisComponent, PlotComponent],
  template: `
    <svg ngvzPlot #plot="ngvzPlot" [xScale]="times" [yScale]="names">
      <g ngvzAxis="bottom" class="no-domain" [tickSize]="-plot.height()"></g>
      <g ngvzAxis="left" class="no-domain" [tickSize]="0"></g>
      @for (server of servers; track server.name) {
        <g [style.translate]="'0 ' + plot.y(server.name) + 'px'">
          <line
            [attr.x1]="plot.x(server.min)"
            [attr.x2]="plot.x(server.max)"
            [attr.y1]="plot.bandHeight() / 2"
            [attr.y2]="plot.bandHeight() / 2"
          />
          <rect
            rx="3"
            [attr.x]="plot.x(server.q1)"
            [attr.width]="plot.x(server.q3) - plot.x(server.q1)"
            [attr.height]="plot.bandHeight()"
          />
          <line
            class="median"
            [attr.x1]="plot.x(server.median)"
            [attr.x2]="plot.x(server.median)"
            [attr.y2]="plot.bandHeight()"
          />
        </g>
      }
    </svg>
  `,
  styles: `
    svg {
      aspect-ratio: 3;
    }

    line {
      stroke: currentColor;
    }

    rect {
      fill: light-dark(#6aa4ea, #2159a5);
    }

    .median {
      stroke-width: 2;
    }
  `,
})
export class BoxPlotExample {
  readonly servers = [
    { name: 'Paris', times: [81, 95, 102, 110, 118, 121, 134, 150, 192] },
    { name: 'Oslo', times: [60, 72, 75, 78, 80, 85, 91, 99, 124] },
    { name: 'Rome', times: [104, 131, 144, 152, 163, 178, 190, 215, 260] },
  ].map(({ name, times }) => {
    const quantile = (p: number) => quantileSorted(times, p) ?? 0;
    return {
      name,
      min: quantile(0),
      q1: quantile(0.25),
      median: quantile(0.5),
      q3: quantile(0.75),
      max: quantile(1),
    };
  });

  readonly names = scaleBand()
    .domain(this.servers.map(({ name }) => name))
    .padding(0.4);
  readonly times = scaleLinear().domain([0, 280]);
}
