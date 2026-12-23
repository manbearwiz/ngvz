import { Component, inject } from '@angular/core';
import { GroupedBarComponent, NGVZ_ORDINAL_COLORS } from 'ngvz';
import { sales } from './data';

@Component({
  selector: 'app-grouped-bar-palette',
  imports: [GroupedBarComponent],
  providers: [
    { provide: NGVZ_ORDINAL_COLORS, useValue: ['#4e79a7', '#f28e2b', '#59a14f', '#e15759'] },
  ],
  template: `<ngvz-grouped-bar width="480" height="300" [data]="sales" [colors]="colors" />`,
})
export class GroupedBarPalette {
  readonly sales = sales;
  readonly colors = inject(NGVZ_ORDINAL_COLORS);
}
