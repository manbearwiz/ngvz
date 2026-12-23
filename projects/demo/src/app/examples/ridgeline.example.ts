import { Component } from '@angular/core';
import { range } from 'd3-array';
import { scaleLinear } from 'd3-scale';
import { curveBasis } from 'd3-shape';
import {
  AxisComponent,
  NgvzAreaDirective,
  NgvzXTickDirective,
  NgvzYTickDirective,
  PlotComponent,
} from 'ngvz';

const months = [
  { name: 'January', mean: 1, spread: 4.5 },
  { name: 'February', mean: 3, spread: 4.5 },
  { name: 'March', mean: 7, spread: 4 },
  { name: 'April', mean: 11, spread: 4 },
  { name: 'May', mean: 16, spread: 3.5 },
  { name: 'June', mean: 20, spread: 3 },
  { name: 'July', mean: 23, spread: 2.8 },
  { name: 'August', mean: 22, spread: 2.8 },
  { name: 'September', mean: 18, spread: 3.2 },
  { name: 'October', mean: 12, spread: 3.8 },
  { name: 'November', mean: 6, spread: 4 },
  { name: 'December', mean: 2, spread: 4.5 },
];

/** How often each temperature occurs in a month, in a made-up city. */
@Component({
  selector: 'app-ridgeline-example',
  imports: [
    AxisComponent,
    NgvzAreaDirective,
    NgvzXTickDirective,
    NgvzYTickDirective,
    PlotComponent,
  ],
  template: `
    <svg ngvzPlot #plot="ngvzPlot" [xScale]="temperature" [yScale]="rows">
      <!-- Spans the plot, so a color is the same temperature in every month. -->
      <linearGradient
        id="temperature"
        gradientUnits="userSpaceOnUse"
        x1="0"
        [attr.x2]="plot.width()"
      >
        <stop class="cold" />
        <stop class="mild" offset="0.5" />
        <stop class="hot" offset="1" />
      </linearGradient>
      <g ngvzAxis="bottom" class="no-domain" [tickSize]="-plot.height()">
        <ng-container *ngvzXTick="let degrees of plot">{{ degrees }}°C</ng-container>
      </g>
      <g ngvzAxis="left" class="no-domain" [tickSize]="0" [tickCount]="months.length">
        <ng-container *ngvzYTick="let row of plot">{{ months[row].name }}</ng-container>
      </g>
      @for (month of months; track month.name) {
        <path [ngvzArea]="month.ridge" [curve]="curveBasis" />
      }
    </svg>
  `,
  styles: `
    svg {
      padding: 4em 1.25em 2.5em 6em;
    }

    path {
      fill: url('#temperature');
      stroke: var(--ngvz-background, Canvas);
      stroke-width: 1.5;
    }

    .cold {
      stop-color: #2a78d6;
    }

    .mild {
      stop-color: light-dark(#d8d5cf, #6b6f78);
    }

    .hot {
      stop-color: #e5484d;
    }
  `,
})
export class RidgelineExample {
  readonly curveBasis = curveBasis;

  readonly temperature = scaleLinear().domain([-12, 34]);
  // One for each month, from top to bottom.
  readonly rows = scaleLinear().domain([months.length - 1, 0]);

  readonly months = months.map(({ name, mean, spread }, row) => ({
    name,
    ridge: range(-12, 35).map((degrees) => {
      const density = Math.exp(-((degrees - mean) ** 2) / (2 * spread ** 2)) / spread;
      // Taller than a row, so it overlaps the month before.
      return { x: degrees, y0: row, y1: row - 10 * density };
    }),
  }));
}
