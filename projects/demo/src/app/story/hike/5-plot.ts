import { Component } from '@angular/core';
import { scaleLinear } from 'd3-scale';
import { NgvzAreaDirective, PlotComponent } from 'ngvz';
import { ridges, trail } from './trail';

@Component({
  selector: 'app-hike-plot',
  imports: [NgvzAreaDirective, PlotComponent],
  template: `
    @let hour = plot.pointer()?.x ?? 13;

    <svg ngvzPlot #plot="ngvzPlot" [xScale]="hours" [yScale]="meters">
      <circle class="sun" r="28" [attr.cx]="plot.x(17)" [attr.cy]="plot.y(3500)" />
      @for (ridge of ridges; track $index) {
        <path class="ridge" [ngvzArea]="ridge" />
      }
      <text class="flag" [attr.x]="plot.x(13)" [attr.y]="plot.y(2890)">🚩</text>
      <circle class="hiker" r="6" [attr.cx]="plot.x(hour)" [attr.cy]="plot.y(height(hour))" />
    </svg>
  `,
  styles: `
    :host {
      display: block;
      --ngvz-padding: 0;
    }

    svg {
      overflow: hidden;
      border-radius: 1rem;
      background: linear-gradient(#262a58, #a0527c 60%, #f6a96b);
      touch-action: pan-y;
    }

    .sun {
      fill: #ffe3a8;
      filter: drop-shadow(0 0 24px #ffb35c);
    }

    .ridge {
      fill: #7d4a7c;
    }

    .ridge:nth-of-type(2) {
      fill: #4c3463;
    }

    .ridge:nth-of-type(3) {
      fill: #1d1838;
    }

    .flag {
      font-size: 1.25rem;
      text-anchor: middle;
    }

    .hiker {
      fill: #ffd166;
      stroke: #1d1838;
      stroke-width: 2;
    }
  `,
})
export class HikePlot {
  readonly ridges = ridges;
  readonly hours = scaleLinear().domain([5, 21]);
  readonly meters = scaleLinear().domain([500, 4400]);

  /** Height of the trail at any time of the day. */
  readonly height = scaleLinear(
    trail.map(({ x }) => x),
    trail.map(({ height }) => height),
  );
}
