import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { LineComponent, NgvzMarkDirective } from 'ngvz';
import { toSeries } from './data';

@Component({
  selector: 'app-line-css',
  imports: [LineComponent, NgvzMarkDirective],
  template: `
    <ngvz-line #chart [data]="rates.value()" utc>
      <svg:path
        *ngvzMark="let mark of chart"
        class="mark"
        [attr.d]="mark.path"
        [style.stroke]="mark.color"
      />
    </ngvz-line>
  `,
  styles: `
    ngvz-line {
      --ngvz-background: #1e1b4b; /* separators and outlines */
      --ngvz-color-1: #7dd3fc;
      --ngvz-color-2: #fda4af;
      --ngvz-color-3: #fde047;
      --ngvz-color-4: #86efac;
      padding: 1rem;
      border-radius: 1rem;
      background: #1e1b4b;
      color: #e0e7ff; /* axes, legend and labels */
    }

    /* Elements in a slot are your own, so your styles apply to them. */
    .mark {
      fill: none;
      stroke-width: 2px;
      transition: filter 0.2s;
    }

    .mark:hover {
      filter: brightness(1.3) drop-shadow(0 0 6px #a5b4fc);
    }
  `,
})
export class LineCss {
  readonly rates = httpResource(() => 'data/metro-unemployment.json', { parse: toSeries });
}
