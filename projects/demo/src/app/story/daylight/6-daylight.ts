import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { scaleLinear, scaleUtc } from 'd3-scale';
import { AxisComponent, NgvzAreaDirective, NgvzXTickDirective, PlotComponent } from 'ngvz';
import { City, SUNRISE, cities, days, hoursAbove, light, longest, oslo } from './sun';

@Component({
  selector: 'app-daylight',
  imports: [
    AxisComponent,
    DatePipe,
    DecimalPipe,
    NgvzAreaDirective,
    NgvzXTickDirective,
    PlotComponent,
  ],
  template: `
    @let at = plot.pointer();
    @let day = dayAt(at?.x) ?? longest;
    @let city = cityAt(at?.y) ?? shown() ?? oslo;

    <svg ngvzPlot #plot="ngvzPlot" [xScale]="year" [yScale]="hours" [class.travels]="shown()">
      <text class="title" y="-40">A year of light in {{ city.name }}</text>
      <text class="subtitle" y="-17" (animationiteration)="next(city)">
        {{ day | date: 'MMMM d' : 'UTC' }} has
        {{ hoursAbove(SUNRISE, day, city.latitude) | number: '1.0-1' }} hours of daylight
      </text>

      <!-- An SVG of its own cuts off what is outside of it. -->
      <svg [attr.width]="plot.width()" [attr.height]="plot.height()">
        <rect class="night" width="100%" height="100%" />
        @for (band of bands.get(city); track $index) {
          <path class="light" [ngvzArea]="band" />
        }
      </svg>
      <text class="name dark" x="12" y="22">Night</text>
      <text class="name" [attr.x]="plot.x(days[250])" [attr.y]="plot.y(12) - 8">Day</text>

      @for (hour of [6, 12, 18]; track hour) {
        <line [attr.x2]="plot.width()" [attr.y1]="plot.y(hour)" [attr.y2]="plot.y(hour)" />
        <text class="hour" x="-8" dy="0.32em" [attr.y]="plot.y(hour)">{{ hour }}:00</text>
      }
      <g ngvzAxis="bottom" class="no-domain" [tickCount]="4">
        <ng-container *ngvzXTick="let day of plot">{{ day | date: 'MMM' : 'UTC' }}</ng-container>
      </g>

      <line
        class="today"
        [attr.x1]="plot.x(day)"
        [attr.x2]="plot.x(day)"
        [attr.y2]="plot.height()"
      />
      @for (place of cities; track place.name) {
        <text
          class="city"
          dy="0.32em"
          [class.current]="place === city"
          [attr.x]="plot.width() + 12"
          [attr.y]="(($index + 0.5) / cities.length) * plot.height()"
        >
          {{ place.name }}
        </text>
      }
    </svg>
  `,
  styles: `
    :host {
      display: block;
      color: light-dark(#666, #aaa);
      --ngvz-padding: 4.75rem 5rem 2rem 3rem;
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
      animation: stay 4s infinite;
    }

    .night {
      fill: #1f2a44;
    }

    /* From the last light of the evening to the day. */
    .light {
      fill: #3a4a6b;
    }

    .light:nth-of-type(2) {
      fill: #6f819f;
    }

    .light:nth-of-type(3) {
      fill: #b9c2cc;
    }

    .light:nth-of-type(4) {
      fill: #fbf0d5;
    }

    .travels .light {
      transition: d 1.5s ease-in-out;
    }

    /* Keeps up with the pointer. */
    svg:hover .light {
      transition: d 0.4s;
    }

    .name {
      fill: #1f2a44;
      font:
        italic 0.9375rem Georgia,
        serif;
    }

    .dark {
      fill: #fff;
    }

    line {
      stroke: #808080;
      stroke-opacity: 0.3;
    }

    .today {
      stroke: #d1495b;
      stroke-opacity: 1;
    }

    .hour {
      text-anchor: end;
    }

    .city {
      font-size: 0.8125rem;
      opacity: 0.5;
      transition: opacity 0.4s;
    }

    .current {
      font-weight: 600;
      opacity: 1;
    }

    /* Only tells when it is time for the next city. */
    @keyframes stay {
      to {
        opacity: 1;
      }
    }

    @media (prefers-reduced-motion) {
      .subtitle {
        animation: none;
      }

      svg .light {
        transition: none;
      }
    }
  `,
})
export class Daylight {
  readonly SUNRISE = SUNRISE;
  readonly hoursAbove = hoursAbove;
  readonly longest = longest;
  readonly days = days;
  readonly cities = cities;
  readonly oslo = oslo;

  readonly year = scaleUtc().domain([days[0], days[364]]);
  /** From midnight at the top to midnight at the bottom. */
  readonly hours = scaleLinear().domain([24, 0]);

  /** When it is astronomical, nautical, and civil twilight, and day. */
  readonly bands = new Map(
    cities.map((city) => [city, [-18, -12, -6, SUNRISE].map((angle) => light(angle, city))]),
  );

  /** The city while nobody points at another one. */
  readonly shown = signal<City | null>(null);

  next(city: City): void {
    this.shown.set(cities[(cities.indexOf(city) + 1) % cities.length]);
  }

  /** The names of the cities are after the last day, and not about any day. */
  dayAt(day: Date | undefined): Date | undefined {
    return day && day < days[364] ? day : undefined;
  }

  /** The city whose name is next to an hour of the plot. */
  cityAt(hour: number | undefined): City | undefined {
    return hour === undefined
      ? undefined
      : cities[Math.min(Math.floor((hour / 24) * cities.length), cities.length - 1)];
  }
}
