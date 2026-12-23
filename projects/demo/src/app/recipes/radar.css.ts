import { Component } from '@angular/core';
import { NgvzMarkDirective, RadarComponent } from 'ngvz';
import { skills } from './data';

@Component({
  selector: 'app-radar-css',
  imports: [NgvzMarkDirective, RadarComponent],
  template: `
    <ngvz-radar #chart [data]="skills">
      <svg:path
        *ngvzMark="let mark of chart"
        class="mark"
        [attr.d]="mark.path"
        [style.color]="mark.color"
      />
    </ngvz-radar>
  `,
  styles: `
    ngvz-radar {
      --ngvz-background: #1e1b4b; /* separators and outlines */
      --ngvz-color-1: #7dd3fc;
      --ngvz-color-2: #fda4af;
      padding: 1rem;
      border-radius: 1rem;
      background: #1e1b4b;
      color: #e0e7ff; /* axes, lines and labels next to the marks */
    }

    /* Elements in a slot are your own, so your styles apply to them. */
    .mark {
      fill: currentColor;
      fill-opacity: 0.25;
      stroke: currentColor;
      stroke-width: 2px;
      transition: filter 0.2s;
    }

    .mark:hover {
      filter: brightness(1.3) drop-shadow(0 0 6px #a5b4fc);
    }
  `,
})
export class RadarCss {
  readonly skills = skills;
}
