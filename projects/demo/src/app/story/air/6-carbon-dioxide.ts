import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { least } from 'd3-array';
import { scaleLinear, scaleUtc } from 'd3-scale';
import { curveMonotoneX } from 'd3-shape';
import { AxisComponent, NgvzLineDirective, NgvzXTickDirective, PlotComponent } from 'ngvz';
import { Year, years } from './air';

@Component({
  selector: 'app-carbon-dioxide',
  imports: [
    AxisComponent,
    DatePipe,
    DecimalPipe,
    NgvzLineDirective,
    NgvzXTickDirective,
    PlotComponent,
  ],
  template: `
    @let at = plot.pointer();
    @let current = yearAt(at?.x, at?.y) ?? drawn();

    <svg ngvzPlot #plot="ngvzPlot" [xScale]="months" [yScale]="amount">
      <text class="title" y="-40">Carbon dioxide in {{ current.name }}</text>
      <text class="subtitle" y="-17">
        Up to {{ current.peak.y | number: '1.1-1' }} parts per million above Hawaii
      </text>

      <g ngvzAxis="left" class="no-domain" [tickSize]="-plot.width()"></g>
      <g ngvzAxis="bottom" class="no-domain">
        <ng-container *ngvzXTick="let month of plot">
          {{ month | date: 'MMM' : 'UTC' }}
        </ng-container>
      </g>

      @for (year of years; track year.name) {
        <path
          class="year"
          pathLength="1"
          [class.current]="year === current"
          [style.--age]="$index / $count"
          [ngvzLine]="year.months"
          [curve]="curve"
          (animationstart)="drawn.set(year)"
        />
        @if (year === current || isLabeled(year, current)) {
          <text
            class="name"
            dy="0.32em"
            [class.current]="year === current"
            [attr.x]="plot.width() + 8"
            [attr.y]="plot.y(year.end)"
          >
            {{ year.name }}
          </text>
        }
      }
      <circle r="4" [attr.cx]="plot.x(current.peak.x)" [attr.cy]="plot.y(current.peak.y)" />
    </svg>
  `,
  styles: `
    :host {
      display: block;
      color: light-dark(#666, #aaa);
      --ngvz-padding: 4.75rem 3rem 2rem 2.5rem;
    }

    svg {
      aspect-ratio: 4 / 3;
      touch-action: pan-y;
    }

    .title {
      fill: light-dark(#121212, #eee);
      font:
        1.5rem Georgia,
        serif;
    }

    .subtitle {
      font:
        0.9375rem Georgia,
        serif;
    }

    /* From the first year to the last one, in color and in time. */
    .year {
      fill: none;
      stroke: color-mix(
        in oklab,
        light-dark(#a3141f, #ff6a5e) calc(var(--age) * 100%),
        light-dark(#ddd5c5, #4d463c)
      );
      stroke-width: 1.25;
      transition: opacity 0.2s;
      animation: draw 1s calc(var(--age) * 7s) ease-out backwards;
    }

    .year.current {
      stroke-width: 3;
    }

    svg:hover .year:not(.current) {
      opacity: 0.4;
    }

    .name {
      font-size: 0.8125rem;
    }

    .name.current {
      fill: light-dark(#121212, #eee);
      font-weight: 600;
    }

    circle {
      fill: light-dark(#121212, #eee);
    }

    @keyframes draw {
      from {
        stroke-dasharray: 0 1;
      }
      to {
        stroke-dasharray: 1 0;
      }
    }

    @media (prefers-reduced-motion) {
      .year {
        animation: none;
      }
    }
  `,
})
export class CarbonDioxide {
  readonly years = years;
  readonly curve = curveMonotoneX;
  readonly months = scaleUtc().domain([Date.UTC(2026, 0), Date.UTC(2026, 11)]);
  readonly amount = scaleLinear().domain([310, 435]);

  /** The latest year with a line, while nobody points at one. */
  readonly drawn = signal(years[years.length - 1]);

  /** The year whose line is the closest to a point. */
  yearAt(date: Date | undefined, amount: number | undefined): Year | undefined {
    if (!date || amount === undefined) {
      return undefined;
    }
    const month = Math.round(date.getUTCMonth() + date.getUTCDate() / 31);
    return least(years, ({ months, end }) => Math.abs((months[month].y ?? end) - amount));
  }

  /** Every 20 years so far, unless it is too close to the current one. */
  isLabeled({ name }: Year, current: Year): boolean {
    return name % 20 === 0 && name <= this.drawn().name && Math.abs(name - current.name) > 5;
  }
}
