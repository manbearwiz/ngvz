import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { AreaComponent, NgvzMarkDirective } from 'ngvz';
import { toSeries } from './data';

@Component({
  selector: 'app-area-css',
  imports: [AreaComponent, NgvzMarkDirective],
  template: `
    <ngvz-area
      #chart
      width="480"
      height="300"
      [data]="unemployed.value()"
      [margin]="margin"
      stacked
      utc
    >
      <svg:path
        *ngvzMark="let mark of chart"
        class="mark"
        [attr.d]="mark.path"
        [style.fill]="mark.color"
      />
    </ngvz-area>
  `,
  styles: `
    ngvz-area {
      padding: 1rem;
      border-radius: 1rem;
      background: #1e1b4b;
      color: #e0e7ff; /* axes, legend and labels */
    }

    /* Elements in a slot are your own, so your styles apply to them. */
    .mark {
      stroke: #1e1b4b;
      stroke-width: 2px;
      transition: filter 0.2s;
    }

    .mark:hover {
      filter: brightness(1.3) drop-shadow(0 0 6px #a5b4fc);
    }
  `,
})
export class AreaCss {
  readonly unemployed = httpResource(() => 'data/industry-unemployment.json', { parse: toSeries });
  readonly margin = { top: 20, right: 170, bottom: 30, left: 40 };
}
