import { Component } from '@angular/core';
import { curveLinearClosed, lineRadial } from 'd3-shape';
import { ColorPipe, LegendComponent, OrdinalColorScale } from 'ngvz';

/** Ratings of two phones, from 0 to 10. */
@Component({
  selector: 'app-radar-example',
  imports: [ColorPipe, LegendComponent],
  providers: [OrdinalColorScale],
  template: `
    <ngvz-legend [keys]="['Nova 5', 'Pico X']" />

    <svg viewBox="-150 -126 300 252">
      @for (level of [2, 4, 6, 8, 10]; track level) {
        <path class="grid" [attr.d]="outline([level, level, level, level, level, level])" />
      }
      @for (label of labels; track label) {
        <g [style.rotate.deg]="60 * $index">
          <line class="grid" y2="-100" />
          <text y="-116" [style.rotate.deg]="-60 * $index">{{ label }}</text>
        </g>
      }
      @for (phone of phones; track phone.name) {
        <g class="phone" [style.color]="phone.name | ngvzColor">
          <path [attr.d]="outline(phone.ratings)" />
          @for (rating of phone.ratings; track $index) {
            <circle r="4" [attr.cy]="-10 * rating" [style.rotate.deg]="60 * $index">
              <title>{{ phone.name }}, {{ labels[$index] }}: {{ rating }}</title>
            </circle>
          }
        </g>
      }
    </svg>
  `,
  styles: `
    svg {
      display: block;
      width: 100%;
      height: 26rem;
    }

    text {
      fill: currentColor;
      font-size: 9px;
      text-anchor: middle;
      dominant-baseline: central;
      /* Turns the label back around its own position. */
      transform-origin: 0 -116px;
    }

    .grid {
      fill: none;
      stroke: currentColor;
      stroke-opacity: 0.2;
    }

    .phone {
      transition: opacity 0.2s;
    }

    svg:has(.phone:hover) .phone:not(:hover) {
      opacity: 0.2;
    }

    .phone path {
      fill: currentColor;
      fill-opacity: 0.2;
      stroke: currentColor;
      stroke-width: 2;
      stroke-linejoin: round;
    }

    circle {
      fill: currentColor;
      stroke: var(--ngvz-background, Canvas);
    }
  `,
})
export class RadarExample {
  readonly labels = ['Battery', 'Camera', 'Speed', 'Screen', 'Price', 'Weight'];
  readonly phones = [
    { name: 'Nova 5', ratings: [6, 9, 9, 8, 4, 5] },
    { name: 'Pico X', ratings: [9, 5, 6, 7, 9, 8] },
  ];

  outline(ratings: number[]): string | null {
    return lineRadial<number>()
      .angle((_, i) => (i * Math.PI) / 3)
      .radius((rating) => 10 * rating)
      .curve(curveLinearClosed)(ratings);
  }
}
