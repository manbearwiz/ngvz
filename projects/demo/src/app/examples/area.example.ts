import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { AreaComponent, SeriesDatum } from 'ngvz';

/** Unemployed people in the US by industry. The data is in thousands. */
@Component({
  selector: 'app-area-example',
  imports: [AreaComponent],
  template: `<ngvz-area
    width="960"
    height="500"
    [data]="unemployed.value()"
    [margin]="margin"
    yLabel="Unemployed people"
    stacked
    utc
  />`,
})
export class AreaExample {
  // Fits the names of the industries in the legend.
  readonly margin = { top: 20, right: 170, bottom: 30, left: 40 };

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
