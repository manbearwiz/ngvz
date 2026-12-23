import { Component } from '@angular/core';
import { HistogramComponent, NgvzMarkDirective } from 'ngvz';
import { times } from './data';

@Component({
  selector: 'app-histogram-css',
  imports: [HistogramComponent, NgvzMarkDirective],
  template: `
    <ngvz-histogram #chart [data]="times" [bins]="10">
      <svg:rect
        *ngvzMark="let mark of chart"
        class="mark"
        [attr.width]="mark.width"
        [attr.height]="mark.height"
      />
    </ngvz-histogram>
  `,
  styles: `
    ngvz-histogram {
      --ngvz-background: #1e1b4b; /* separators and outlines */
      --ngvz-color-1: #7dd3fc;
      padding: 1rem;
      border-radius: 1rem;
      background: #1e1b4b;
      color: #e0e7ff; /* axes, lines and labels next to the marks */
    }

    /* Elements in a slot are your own, so your styles apply to them. */
    .mark {
      fill: var(--ngvz-color-1);
      stroke: #1e1b4b;
      stroke-width: 2px;
      transition: filter 0.2s;
    }

    .mark:hover {
      filter: brightness(1.3) drop-shadow(0 0 6px #a5b4fc);
    }
  `,
})
export class HistogramCss {
  readonly times = times;
}
