import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { AreaComponent, SeriesDatum } from 'ngvz';

/** Unemployed people in the US by industry. The data is in thousands. */
@Component({
  selector: 'app-area-example',
  imports: [AreaComponent],
  template: `<ngvz-area [data]="unemployed.value()" stacked utc />`,
})
export class AreaExample {
  readonly unemployed = httpResource(() => 'data/industry-unemployment.json', {
    parse: (json): SeriesDatum[] =>
      (json as { date: string; [industry: string]: string | number }[]).map(
        ({ date, ...counts }) => ({
          x: new Date(date),
          values: new Map(
            Object.entries(counts).map(([industry, count]) => [industry, Number(count) * 1000]),
          ),
        }),
      ),
  });
}
