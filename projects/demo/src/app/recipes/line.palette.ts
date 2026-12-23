import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { LineComponent, NGVZ_ORDINAL_COLORS } from 'ngvz';
import { toSeries } from './data';

@Component({
  selector: 'app-line-palette',
  imports: [LineComponent],
  providers: [
    { provide: NGVZ_ORDINAL_COLORS, useValue: ['#4e79a7', '#f28e2b', '#59a14f', '#e15759'] },
  ],
  template: `<ngvz-line width="480" height="300" [data]="rates.value()" utc />`,
})
export class LinePalette {
  readonly rates = httpResource(() => 'data/metro-unemployment.json', { parse: toSeries });
}
