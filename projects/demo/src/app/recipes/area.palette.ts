import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { AreaComponent, NGVZ_ORDINAL_COLORS } from 'ngvz';
import { toSeries } from './data';

@Component({
  selector: 'app-area-palette',
  imports: [AreaComponent],
  providers: [
    {
      provide: NGVZ_ORDINAL_COLORS,
      useValue: [
        '#4e79a7',
        '#f28e2b',
        '#59a14f',
        '#e15759',
        '#76b7b2',
        '#edc948',
        '#b07aa1',
        '#9c755f',
      ],
    },
  ],
  template: `<ngvz-area
    width="480"
    height="300"
    [data]="unemployed.value()"
    [margin]="margin"
    stacked
    utc
  />`,
})
export class AreaPalette {
  readonly unemployed = httpResource(() => 'data/industry-unemployment.json', { parse: toSeries });
  readonly margin = { top: 20, right: 170, bottom: 30, left: 40 };
}
