import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { symbolCircle } from 'd3-shape';
import { Coordinates, ScatterComponent } from 'ngvz';

/** Fuel efficiency (x) and horsepower (y) of cars from the 1970s. */
@Component({
  selector: 'app-scatter-example',
  imports: [ScatterComponent],
  template: `<ngvz-scatter width="960" height="500" [data]="cars.value()" [symbolType]="symbol" />`,
})
export class ScatterExample {
  readonly symbol = symbolCircle;

  readonly cars = httpResource(() => 'data/cars.json', {
    parse: (json): Coordinates[] =>
      (json as { mpg: number; hp: number }[]).map(({ mpg, hp }) => ({ x: mpg, y: hp })),
  });
}
