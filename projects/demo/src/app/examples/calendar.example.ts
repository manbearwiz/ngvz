import { DatePipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { range } from 'd3-array';
import { scaleBand } from 'd3-scale';
import { AxisComponent, PlotComponent, TooltipComponent } from 'ngvz';

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Kilometers that somebody ran on each day of 2025. */
const days = range(365).map((day) => {
  const date = new Date(2025, 0, day + 1);
  const weekday = weekdays[date.getDay()];
  // The year starts on a Wednesday.
  const week = String(Math.floor((day + 3) / 7));
  // Looks random, but is the same every time.
  const luck = Math.abs(Math.sin((day + 1) ** 2));
  const training = 1 + Math.sin((day / 365) * 2 * Math.PI - 1);
  const weekend = weekday === 'Sun' ? 1.6 : 1;
  return { date, weekday, week, km: luck < 0.35 ? 0 : Math.round(luck * training * weekend * 7) };
});

@Component({
  selector: 'app-calendar-example',
  imports: [AxisComponent, DatePipe, PlotComponent, TooltipComponent],
  template: `
    <svg ngvzPlot #plot="ngvzPlot" [xScale]="weeks" [yScale]="weekdays">
      <g ngvzAxis="left" class="no-domain" [tickSize]="0"></g>
      @for (day of days; track day.date) {
        <rect
          rx="2"
          [attr.x]="plot.x(day.week)"
          [attr.y]="plot.y(day.weekday)"
          [attr.width]="plot.bandWidth()"
          [attr.height]="plot.bandHeight()"
          [class.rest]="day.km === 0"
          [style.fill-opacity]="day.km ? 0.2 + day.km / 25 : null"
          (mouseenter)="hovered.set(day)"
          (mouseleave)="hovered.set(null)"
        />
        @if (day.date.getDate() === 1) {
          <text y="-6" [attr.x]="plot.x(day.week)">{{ day.date | date: 'MMM' }}</text>
        }
      }
    </svg>

    @if (hovered(); as day) {
      <ngvz-tooltip>
        {{ day.date | date: 'EEEE, MMMM d' }}: <strong>{{ day.km || 'no' }} km</strong>
      </ngvz-tooltip>
    }
  `,
  styles: `
    svg {
      aspect-ratio: 6;
      padding: 1.75em 0 0 3em;
    }

    rect {
      fill: light-dark(#0b6b45, #4fd39a);
    }

    .rest {
      fill: currentColor;
      fill-opacity: 0.07;
    }

    rect:hover {
      stroke: currentColor;
    }
  `,
})
export class CalendarExample {
  readonly days = days;
  readonly weeks = scaleBand()
    .domain(days.map(({ week }) => week))
    .padding(0.15);
  readonly weekdays = scaleBand().domain(weekdays).padding(0.15);
  readonly hovered = signal<(typeof days)[number] | null>(null);
}
