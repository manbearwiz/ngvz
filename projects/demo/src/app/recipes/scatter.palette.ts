import { Component } from '@angular/core';
import {
  FillOrdinalDirective,
  NGVZ_ORDINAL_COLORS,
  NgvzMarkDirective,
  OrdinalColorScale,
  ScatterComponent,
} from 'ngvz';
import { planets } from './data';

@Component({
  selector: 'app-scatter-palette',
  imports: [FillOrdinalDirective, NgvzMarkDirective, ScatterComponent],
  providers: [
    { provide: NGVZ_ORDINAL_COLORS, useValue: ['#4e79a7', '#f28e2b', '#59a14f', '#e15759'] },
    OrdinalColorScale,
  ],
  template: `
    <ngvz-scatter #chart width="480" height="300" [data]="planets">
      <svg:circle *ngvzMark="let planet of chart" r="7" [ngvzFillOrdinal]="planet.datum.type" />
    </ngvz-scatter>
  `,
})
export class ScatterPalette {
  readonly planets = planets;
}
