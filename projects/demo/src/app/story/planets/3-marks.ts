import { Component } from '@angular/core';
import { NgvzMarkDirective, ScatterComponent } from 'ngvz';
import { planets } from './planets';

@Component({
  selector: 'app-marks-step',
  imports: [NgvzMarkDirective, ScatterComponent],
  template: `
    <ngvz-scatter #chart [data]="planets">
      <svg:circle
        *ngvzMark="let planet of chart"
        [attr.r]="3 + planet.datum.y / 6"
        [style.fill]="planet.datum.color"
      />
    </ngvz-scatter>
  `,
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
export class MarksStep {
  readonly planets = planets;
}
