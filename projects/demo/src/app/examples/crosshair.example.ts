import { DatePipe, DecimalPipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, computed, signal } from '@angular/core';
import { bisector } from 'd3-array';
import { scaleLinear, scaleTime } from 'd3-scale';
import {
  AxisComponent,
  ColorPipe,
  LegendComponent,
  NgvzLineDirective,
  OrdinalColorScale,
  PlotComponent,
  TooltipComponent,
} from 'ngvz';

/** Unemployment rate of four US metropolitan areas, in percent. */
@Component({
  selector: 'app-crosshair-example',
  imports: [
    AxisComponent,
    ColorPipe,
    DatePipe,
    DecimalPipe,
    LegendComponent,
    NgvzLineDirective,
    PlotComponent,
    TooltipComponent,
  ],
  providers: [OrdinalColorScale],
  template: `
    <ngvz-legend [keys]="metros()" />

    <svg
      ngvzPlot
      #plot="ngvzPlot"
      [xScale]="time()"
      [yScale]="percent"
      (pointermove)="pointed.set(plot.valueAt($event).x)"
      (pointerleave)="pointed.set(undefined)"
    >
      <g ngvzAxis="left" class="no-domain" [tickSize]="-plot.width()"></g>
      <g ngvzAxis="bottom"></g>
      @for (line of lines(); track line.metro) {
        <path [ngvzLine]="line.points" [style.stroke]="line.metro | ngvzColor" />
      }
      @if (month(); as month) {
        <g [style.translate]="plot.x(month.date) + 'px'">
          <line [attr.y2]="plot.height()" />
          @for (metro of metros(); track metro) {
            <circle r="4" [attr.cy]="plot.y(month.rates[metro])" [style.fill]="metro | ngvzColor" />
          }
        </g>
      }
    </svg>

    @if (month(); as month) {
      <ngvz-tooltip>
        <strong>{{ month.date | date: 'MMMM y' }}</strong>
        @for (metro of metros(); track metro) {
          <div>{{ metro }}: {{ month.rates[metro] | number: '1.1' }}%</div>
        }
      </ngvz-tooltip>
    }
  `,
  styles: `
    svg {
      aspect-ratio: 5 / 2;
      min-height: 14rem;
      touch-action: pan-y;
    }

    path {
      fill: none;
      stroke-width: 2;
    }

    line {
      stroke: currentColor;
      stroke-opacity: 0.5;
    }

    circle {
      stroke: var(--ngvz-background, Canvas);
      stroke-width: 2;
    }
  `,
})
export class CrosshairExample {
  private readonly data = httpResource<({ date: string } & Record<string, string | number>)[]>(
    () => 'data/metro-unemployment.json',
    { defaultValue: [] },
  );

  readonly months = computed(() =>
    this.data.value().map(({ date, ...rates }) => ({
      date: new Date(`${date}T00:00`),
      rates: rates as Record<string, number>,
    })),
  );
  readonly metros = computed(() => Object.keys(this.months()[0]?.rates ?? {}));
  readonly lines = computed(() =>
    this.metros().map((metro) => ({
      metro,
      points: this.months().map(({ date, rates }) => ({ x: date, y: rates[metro] })),
    })),
  );

  readonly time = computed(() => {
    const months = this.months();
    return months.length
      ? scaleTime().domain([months[0].date, months[months.length - 1].date])
      : null;
  });
  readonly percent = scaleLinear().domain([0, 18]);

  /** The date under the pointer. */
  readonly pointed = signal<Date | undefined>(undefined);
  /** The month closest to it. */
  readonly month = computed(() => {
    const [months, date] = [this.months(), this.pointed()];
    return date && months[bisector((month: { date: Date }) => month.date).center(months, date)];
  });
}
