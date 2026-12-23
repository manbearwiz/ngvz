import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { GroupedBarComponent, BarDatum } from 'ngvz';

@Component({
  selector: 'app-grouped-bar-example',
  imports: [GroupedBarComponent],
  template: `<ngvz-grouped-bar
    width="960"
    height="500"
    [data]="data.value()"
    yLabel="Population"
  />`,
})
export class GroupedBarExample {
  readonly data = httpResource(() => 'data/state-population.json', {
    parse: (json): BarDatum[] =>
      (json as { State: string; [age: string]: string | number }[])
        .slice(0, 6) // The file is sorted by population, so these are the largest states.
        .map(({ State, ...ages }) => ({
          name: State,
          values: new Map(Object.entries(ages).map(([age, count]) => [age, Number(count)])),
        })),
  });
}
