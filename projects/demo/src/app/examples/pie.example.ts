import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { PieComponent, PieDatum } from 'ngvz';

@Component({
  selector: 'app-pie-example',
  imports: [PieComponent],
  template: `<ngvz-pie width="960" height="500" [data]="data.value()" />`,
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
