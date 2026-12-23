import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { StackedBarComponent, BarDatum } from 'ngvz';

@Component({
  selector: 'app-stacked-bar-example',
  imports: [StackedBarComponent],
  template: `<ngvz-stacked-bar [data]="data.value()" />`,
  styles: `
    /* Ages have an order, so they get shades of a single color. */
    ngvz-stacked-bar {
      --ngvz-color-1: #cfe2fb;
      --ngvz-color-2: #bbd5f5;
      --ngvz-color-3: #a8c8ef;
      --ngvz-color-4: #94bae9;
      --ngvz-color-5: #80ade3;
      --ngvz-color-6: #6ca0dd;
      --ngvz-color-7: #5892d7;
      --ngvz-color-8: #4585d1;
      --ngvz-color-9: #3178cb;
    }
  `,
})
export class StackedBarExample {
  readonly data = httpResource(() => 'data/state-population.json', {
    parse: (json): BarDatum[] =>
      (json as { State: string; [age: string]: string | number }[])
        .slice(0, 20) // The file is sorted by population, so these are the largest states.
        .map(({ State, ...ages }) => ({
          name: State,
          values: new Map(Object.entries(ages).map(([age, count]) => [age, Number(count)])),
        })),
  });
}
