import { Component } from '@angular/core';
import { LineComponent, SeriesDatum } from 'ngvz';

@Component({
  selector: 'app-line-example',
  imports: [LineComponent],
  template: `<ngvz-line width="960" height="500" [data]="data" yLabel="Temperature (°C)" utc />`,
})
export class LineExample {
  readonly data = Array.from({ length: 365 }, (_, day): SeriesDatum => {
    const season = -Math.cos((day / 365) * 2 * Math.PI);
    const outage = day > 90 && day < 120;
    return {
      x: new Date(Date.UTC(2025, 0, 1 + day)),
      values: new Map([
        ['Coast', 12 + 6 * season + Math.random() * 3],
        ['Inland', outage ? null : 9 + 14 * season + Math.random() * 5],
        ['Mountains', 1 + 10 * season + Math.random() * 4],
      ]),
    };
  });
}
