import { Component, computed, viewChild } from '@angular/core';
import { range } from 'd3-array';
import { scaleBand, scaleLinear } from 'd3-scale';
import { area, curveBasis } from 'd3-shape';
import { AxisComponent, NgvzXTickDirective, PlotComponent } from 'ngvz';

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
  imports: [AxisComponent, NgvzXTickDirective, PlotComponent],
  template: `
    <svg ngvzPlot #plot="ngvzPlot" [xScale]="temperature" [yScale]="names">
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
      <g ngvzAxis="left" class="no-domain" [tickSize]="0"></g>
      @for (ridge of ridges(); track ridge.name) {
        <path [attr.d]="ridge.path" [style.translate]="'0 ' + ridge.y + 'px'" />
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
  private readonly plot = viewChild.required(PlotComponent);

  readonly temperature = scaleLinear().domain([-12, 34]);
  readonly names = scaleBand().domain(months.map(({ name }) => name));

  readonly ridges = computed(() => {
    const plot = this.plot();
    return months.map(({ name, mean, spread }) => ({
      name,
      y: plot.y(name) + plot.bandHeight(),
      path: area<number>()
        .x((degrees) => plot.x(degrees))
        .y0(0)
        // Taller than its band, so it overlaps the month before.
        .y1((degrees) => {
          const density = Math.exp(-((degrees - mean) ** 2) / (2 * spread ** 2)) / spread;
          return -10 * plot.bandHeight() * density;
        })
        .curve(curveBasis)(range(-12, 35)),
    }));
  });
}
