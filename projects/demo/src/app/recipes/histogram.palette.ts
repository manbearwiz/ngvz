import { Component } from '@angular/core';
import {
  FillOrdinalDirective,
  HistogramComponent,
  NGVZ_ORDINAL_COLORS,
  NgvzMarkDirective,
  OrdinalColorScale,
} from 'ngvz';
import { times } from './data';

@Component({
  selector: 'app-histogram-palette',
  imports: [FillOrdinalDirective, HistogramComponent, NgvzMarkDirective],
  providers: [
    { provide: NGVZ_ORDINAL_COLORS, useValue: ['#4e79a7', '#f28e2b', '#59a14f', '#e15759'] },
    OrdinalColorScale,
  ],
  template: `
    <ngvz-histogram #chart width="480" height="300" [data]="times" [bins]="10">
      <svg:rect
        *ngvzMark="let bin of chart"
        [attr.width]="bin.width"
        [attr.height]="bin.height"
        [ngvzFillOrdinal]="bin.range[0] < 200 ? 'fast' : 'slow'"
      />
    </ngvz-histogram>
  `,
})
export class HistogramPalette {
  readonly times = times;
}
