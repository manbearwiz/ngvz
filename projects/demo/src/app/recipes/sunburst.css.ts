import { Component } from '@angular/core';
import { NgvzMarkDirective, SunburstComponent } from 'ngvz';
import { disk } from './data';

@Component({
  selector: 'app-sunburst-css',
  imports: [NgvzMarkDirective, SunburstComponent],
  template: `
    <ngvz-sunburst #chart width="400" height="400" [data]="disk">
      <svg:path
        *ngvzMark="let mark of chart"
        class="mark"
        [attr.d]="mark.path"
        [style.fill]="mark.color"
      />
    </ngvz-sunburst>
  `,
  styles: `
    ngvz-sunburst {
      --ngvz-background: #1e1b4b; /* separators and outlines */
      padding: 1rem;
      border-radius: 1rem;
      background: #1e1b4b;
      color: #e0e7ff; /* axes, lines and labels next to the marks */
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
export class SunburstCss {
  readonly disk = disk;
}
