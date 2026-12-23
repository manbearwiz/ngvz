import { Component } from '@angular/core';
import { ScatterComponent } from 'ngvz';
import { planets } from './planets';

@Component({
  selector: 'app-css-step',
  imports: [ScatterComponent],
  template: `<ngvz-scatter [data]="planets" />`,
  styles: `
    :host {
      display: block;
      padding: 1.5rem;
      border-radius: 1rem;
      background: radial-gradient(circle at 30% 20%, #232d63, #080b1c);
      color: #c7d2fe;
      --ngvz-background: #141a3c;
      --ngvz-color-1: #fbbf24;
    }
  `,
})
export class CssStep {
  readonly planets = planets;
}
