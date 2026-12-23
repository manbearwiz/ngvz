import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { StackedBarComponent, BarDatum } from 'ngvz';

@Component({
  selector: 'app-stacked-bar-example',
  imports: [StackedBarComponent],
  template: `<ngvz-stacked-bar
    width="960"
    height="500"
    [data]="data.value()"
    yLabel="Population"
  />`,
})
export class StackedBarExample {
  readonly data = httpResource(() => 'data/state-population.json', {
    parse: (json): BarDatum[] =>
      (json as { State: string; [age: string]: string | number }[]).map(({ State, ...ages }) => ({
        name: State,
        values: new Map(Object.entries(ages).map(([age, count]) => [age, Number(count)])),
      })),
  });
}
