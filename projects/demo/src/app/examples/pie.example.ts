import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { PieComponent, PieDatum } from 'ngvz';

@Component({
  selector: 'app-pie-example',
  imports: [PieComponent],
  template: `<ngvz-pie [data]="data.value()" />`,
  styles: `
    /* Ages have an order, so they get shades of a single color. */
    ngvz-pie {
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
export class PieExample {
  readonly data = httpResource(() => 'data/ages.json', {
    parse: (json): PieDatum[] =>
      (json as { age: string; population: number }[]).map(({ age, population }) => ({
        id: age,
        value: population,
      })),
  });
}
