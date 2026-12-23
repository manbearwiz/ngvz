import { Component } from '@angular/core';
import { NgvzMarkDirective, PieComponent } from 'ngvz';
import { fruits } from './data';

@Component({
  selector: 'app-pie-css',
  imports: [NgvzMarkDirective, PieComponent],
  template: `
    <ngvz-pie #chart width="400" height="400" [data]="fruits">
      <svg:path
        *ngvzMark="let mark of chart"
        class="mark"
        [attr.d]="mark.path"
        [style.fill]="mark.color"
      />
    </ngvz-pie>
  `,
  styles: `
    ngvz-pie {
      --ngvz-background: #1e1b4b; /* separators and outlines */
      padding: 1rem;
      border-radius: 1rem;
      background: #1e1b4b;
      color: #e0e7ff; /* axes, lines and labels next to the marks */
      fill: #1e1b4b; /* labels on the marks */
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
export class PieCss {
  readonly fruits = fruits;
}
