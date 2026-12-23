import { Component, inject } from '@angular/core';
import { NGVZ_ORDINAL_COLORS, StackedBarComponent } from 'ngvz';
import { sales } from './data';

@Component({
  selector: 'app-stacked-bar-palette',
  imports: [StackedBarComponent],
  providers: [
    { provide: NGVZ_ORDINAL_COLORS, useValue: ['#4e79a7', '#f28e2b', '#59a14f', '#e15759'] },
  ],
  template: `<ngvz-stacked-bar width="480" height="300" [data]="sales" [colors]="colors" />`,
})
export class StackedBarPalette {
  readonly sales = sales;
  readonly colors = inject(NGVZ_ORDINAL_COLORS);
}
