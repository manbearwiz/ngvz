import { Component } from '@angular/core';
import { NgvzMarkDirective, TreemapComponent } from 'ngvz';
import { disk } from './data';

@Component({
  selector: 'app-treemap-css',
  imports: [NgvzMarkDirective, TreemapComponent],
  template: `
    <ngvz-treemap #chart [nodes]="disk">
      <svg:rect
        *ngvzMark="let mark of chart"
        class="mark"
        [attr.width]="mark.width"
        [attr.height]="mark.height"
        [style.fill]="mark.color"
      />
    </ngvz-treemap>
  `,
  styles: `
    ngvz-treemap {
      --ngvz-background: #1e1b4b; /* separators and outlines */
      --ngvz-color-1: #7dd3fc;
      --ngvz-color-2: #fda4af;
      --ngvz-color-3: #fde047;
      --ngvz-color-4: #86efac;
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
export class TreemapCss {
  readonly disk = disk;
}
