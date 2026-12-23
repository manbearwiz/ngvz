import { DecimalPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { max, min, range } from 'd3-array';
import { scaleBand, scaleLinear } from 'd3-scale';
import { AxisComponent, NgvzYTickDirective, PlotComponent, TooltipComponent } from 'ngvz';

interface Day {
  date: string;
  open: number;
  close: number;
  high: number;
  low: number;
}

/** Price of a made-up stock. Looks random, but is the same every time. */
const days = range(45).reduce<Day[]>((all, i) => {
  const open = all.at(-1)?.close ?? 100;
  const close = open + 6 * Math.sin(i * i) + 2 * Math.sin(i / 6);
  const wick = 1 + 3 * Math.abs(Math.sin(7 * i));
  const date = new Date(2025, 2, 3 + i).toLocaleDateString('en', {
    month: 'short',
    day: 'numeric',
  });
  const high = Math.max(open, close) + wick;
  return [...all, { date, open, close, high, low: Math.min(open, close) - wick }];
}, []);

@Component({
  selector: 'app-candlestick-example',
  imports: [AxisComponent, DecimalPipe, NgvzYTickDirective, PlotComponent, TooltipComponent],
  template: `
    <svg ngvzPlot #plot="ngvzPlot" [xScale]="dates" [yScale]="prices">
      <g ngvzAxis="left" class="no-domain" [tickSize]="-plot.width()">
        <ng-container *ngvzYTick="let price of plot">\${{ price }}</ng-container>
      </g>
      <g ngvzAxis="bottom"></g>
      @for (day of days; track day.date) {
        <g
          class="candle"
          [class.up]="day.close > day.open"
          [style.translate]="plot.x(day.date) + 'px'"
          (mouseenter)="hovered.set(day)"
          (mouseleave)="hovered.set(null)"
        >
          <!-- Makes all of the column react to the pointer. -->
          <rect class="target" [attr.width]="plot.bandWidth()" [attr.height]="plot.height()" />
          <line
            [attr.x1]="plot.bandWidth() / 2"
            [attr.x2]="plot.bandWidth() / 2"
            [attr.y1]="plot.y(day.high)"
            [attr.y2]="plot.y(day.low)"
          />
          <rect
            [attr.y]="plot.y(day.close > day.open ? day.close : day.open)"
            [attr.width]="plot.bandWidth()"
            [attr.height]="1 + abs(plot.y(day.close) - plot.y(day.open))"
          />
        </g>
      }
    </svg>

    @if (hovered(); as day) {
      <ngvz-tooltip>
        <strong>{{ day.date }}</strong><br />
        Open \${{ day.open | number: '1.2-2' }}, close \${{ day.close | number: '1.2-2' }}<br />
        Low \${{ day.low | number: '1.2-2' }}, high \${{ day.high | number: '1.2-2' }}
      </ngvz-tooltip>
    }
  `,
  styles: `
    svg {
      aspect-ratio: 5 / 2;
      min-height: 14rem;
    }

    .candle {
      --candle: light-dark(#d9480f, #ff8a50);
      fill: var(--candle);
      stroke: var(--candle);
    }

    /* Hollow, so the direction doesn't depend on color alone. */
    .up {
      --candle: light-dark(#1c6fd1, #6aa4ea);
      fill: var(--ngvz-background, Canvas);
    }

    .target {
      fill: transparent;
      stroke: none;
    }

    .candle:hover .target {
      fill: currentColor;
      fill-opacity: 0.08;
    }
  `,
})
export class CandlestickExample {
  readonly days = days;
  readonly dates = scaleBand()
    .domain(days.map(({ date }) => date))
    .padding(0.3);
  readonly prices = scaleLinear()
    .domain([min(days, ({ low }) => low) ?? 0, max(days, ({ high }) => high) ?? 0])
    .nice();
  readonly hovered = signal<Day | null>(null);
  readonly abs = Math.abs;
}
