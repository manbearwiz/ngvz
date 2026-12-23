import { Component } from '@angular/core';
import { HistogramComponent } from 'ngvz';

/** Averages random numbers to get values around 0.5. */
function randomBates(count: number): number {
  return Array.from({ length: count }, Math.random).reduce((a, b) => a + b) / count;
}

@Component({
  selector: 'app-histogram-example',
  imports: [HistogramComponent],
  template: `<ngvz-histogram width="960" height="500" [data]="data" />`,
})
export class HistogramExample {
  readonly data = Array.from({ length: 1000 }, () => randomBates(10));
}
