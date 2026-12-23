import { DatePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, computed, effect, signal } from '@angular/core';
import { scaleBand, scaleLinear } from 'd3-scale';
import { ColorPipe, CompactPipe, OrdinalColorScale, PlotComponent } from 'ngvz';

/** Thousands of unemployed people by industry. */
type Month = { date: string } & Record<string, number | string>;

/** Unemployed people in the US, month by month. */
@Component({
  selector: 'app-bar-race-example',
  imports: [ColorPipe, CompactPipe, DatePipe, PlotComponent],
  providers: [OrdinalColorScale],
  template: `
    <div class="player">
      <button type="button" (click)="toggle()">{{ playing() ? 'Pause' : 'Play' }}</button>
      <input
        #slider
        type="range"
        aria-label="Month"
        [max]="last()"
        [value]="index()"
        (input)="index.set(slider.valueAsNumber)"
      />
      <strong>{{ months.value()[index()]?.date | date: 'MMMM y' }}</strong>
    </div>

    <svg ngvzPlot #plot="ngvzPlot" [xScale]="people()" [yScale]="ranking()">
      @for (bar of bars(); track bar.industry) {
        <g [style.translate]="'0 ' + plot.y(bar.industry) + 'px'">
          <rect
            rx="3"
            [style.width.px]="plot.x(bar.value)"
            [attr.height]="plot.bandHeight()"
            [style.fill]="bar.industry | ngvzColor"
          />
          <text class="name" x="-8" [attr.y]="plot.bandHeight() / 2">{{ bar.industry }}</text>
          <text x="6" [attr.y]="plot.bandHeight() / 2" [style.translate]="plot.x(bar.value) + 'px'">
            {{ bar.value * 1000 | ngvzCompact }}
          </text>
        </g>
      }
    </svg>
  `,
  styles: `
    .player {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    input {
      flex: 1;
    }

    strong {
      width: 9rem;
    }

    svg {
      aspect-ratio: 5 / 2;
      min-height: 14rem;
      padding: 1em 4em 1em 14em;
    }

    g,
    rect,
    text {
      transition: 0.2s linear;
      transition-property: translate, width;
    }

    text {
      dominant-baseline: central;
      font-variant-numeric: tabular-nums;
    }

    .name {
      text-anchor: end;
    }
  `,
})
export class BarRaceExample {
  readonly months = httpResource<Month[]>(() => 'data/industry-unemployment.json', {
    defaultValue: [],
  });
  readonly last = computed(() => Math.max(this.months.value().length - 1, 0));
  readonly index = signal(0);
  readonly playing = signal(false);

  readonly bars = computed(() =>
    Object.entries(this.months.value()[this.index()] ?? {})
      .filter(([key]) => key !== 'date')
      .map(([industry, value]) => ({ industry, value: Number(value) })),
  );
  // The bars keep their order in the page, and only their positions change.
  readonly ranking = computed(() =>
    scaleBand()
      .domain([...this.bars()].sort((a, b) => b.value - a.value).map(({ industry }) => industry))
      .padding(0.15),
  );
  readonly people = computed(() =>
    scaleLinear().domain([0, Math.max(...this.bars().map(({ value }) => value))]),
  );

  constructor() {
    effect((onCleanup) => {
      if (this.playing()) {
        const timer = setInterval(() => this.next(), 200);
        onCleanup(() => clearInterval(timer));
      }
    });
  }

  toggle(): void {
    if (!this.playing() && this.index() === this.last()) {
      this.index.set(0);
    }
    this.playing.update((playing) => !playing);
  }

  private next(): void {
    if (this.index() < this.last()) {
      this.index.update((index) => index + 1);
    } else {
      this.playing.set(false);
    }
  }
}
