import { DecimalPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { scaleBand } from 'd3-scale';
import { AxisComponent, PlotComponent, TooltipComponent } from 'ngvz';

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const hours = Array.from({ length: 24 }, (_, hour) => `${hour}:00`);

/** Visitors of a museum. */
@Component({
  selector: 'app-heatmap-example',
  imports: [AxisComponent, DecimalPipe, PlotComponent, TooltipComponent],
  template: `
    <svg ngvzPlot #plot="ngvzPlot" [xScale]="hours" [yScale]="days">
      @for (cell of cells; track $index) {
        <rect
          rx="2"
          [attr.x]="plot.x(cell.hour)"
          [attr.y]="plot.y(cell.day)"
          [attr.width]="plot.bandWidth()"
          [attr.height]="plot.bandHeight()"
          [style.fill-opacity]="0.05 + 0.95 * (cell.visitors / 1000)"
          (mouseenter)="hovered.set(cell)"
          (mouseleave)="hovered.set(null)"
        />
      }
      <g ngvzAxis="left" class="no-domain" [tickSize]="0"></g>
      <g ngvzAxis="bottom" class="no-domain" [tickSize]="0"></g>
    </svg>

    @if (hovered(); as cell) {
      <ngvz-tooltip>
        {{ cell.day }} at {{ cell.hour }}: <strong>{{ cell.visitors | number: '1.0-0' }}</strong>
      </ngvz-tooltip>
    }
  `,
  styles: `
    svg {
      aspect-ratio: 3;
    }

    rect {
      fill: light-dark(#184f95, #86b6ef);
    }

    rect:hover {
      stroke: currentColor;
      stroke-width: 2;
    }
  `,
})
export class HeatmapExample {
  readonly days = scaleBand().domain(days).padding(0.08);
  readonly hours = scaleBand().domain(hours).padding(0.08);

  readonly cells = days.flatMap((day, d) =>
    hours.map((hour, h) => ({
      day,
      hour,
      // Busiest in the afternoon, and in the weekend.
      visitors: 1000 * Math.exp(-((h - 14) ** 2) / (d > 4 ? 18 : 10)) * (d > 4 ? 1 : 0.6),
    })),
  );
  readonly hovered = signal<(typeof this.cells)[number] | null>(null);
}
