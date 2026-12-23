import { Component } from '@angular/core';
import { curveMonotoneX } from 'd3-shape';
import { AreaComponent, SeriesDatum } from 'ngvz';

@Component({
  selector: 'app-area-example',
  imports: [AreaComponent],
  template: `<ngvz-area
    width="960"
    height="500"
    [data]="data"
    [curve]="curve"
    yLabel="Energy (MWh)"
    stacked
    utc
  />`,
})
export class AreaExample {
  readonly curve = curveMonotoneX;

  readonly data = Array.from({ length: 37 }, (_, month): SeriesDatum => {
    const season = -Math.cos((month / 12) * 2 * Math.PI);
    return {
      x: new Date(Date.UTC(2023, month)),
      values: new Map([
        ['Hydro', 900 + Math.random() * 200],
        ['Wind', 1200 - 500 * season + Math.random() * 400],
        ['Solar', 700 + 600 * season + month * 20],
      ]),
    };
  });
}
