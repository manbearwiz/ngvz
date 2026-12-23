import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { LineComponent, SeriesDatum } from 'ngvz';

/** Monthly unemployment rate of four US metropolitan areas, in percent. */
@Component({
  selector: 'app-line-example',
  imports: [LineComponent],
  template: `<ngvz-line [data]="rates.value()" utc crosshair />`,
})
export class LineExample {
  readonly rates = httpResource(() => 'data/metro-unemployment.json', {
    parse: (json): SeriesDatum[] =>
      (json as { date: string; [metro: string]: string | number }[]).map(({ date, ...rates }) => ({
        x: new Date(date),
        values: new Map(Object.entries(rates).map(([metro, rate]) => [metro, Number(rate)])),
      })),
  });
}
