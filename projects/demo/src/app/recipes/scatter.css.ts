import { Component } from '@angular/core';
import { NgvzMarkDirective, ScatterComponent } from 'ngvz';
import { planets } from './data';

@Component({
  selector: 'app-scatter-css',
  imports: [NgvzMarkDirective, ScatterComponent],
  template: `
    <ngvz-scatter #chart [data]="planets">
      <svg:circle *ngvzMark="let mark of chart" class="mark" r="6" />
    </ngvz-scatter>
  `,
  styles: `
    ngvz-scatter {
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
export class ScatterCss {
  readonly planets = planets;
}
