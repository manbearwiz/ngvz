import { Component, signal } from '@angular/core';
import { HistogramComponent } from 'ngvz';
import { times } from './data';

@Component({
  selector: 'app-histogram-update',
  imports: [HistogramComponent],
  template: `
    <button type="button" (click)="measure()">Measure 100 more</button>
    <ngvz-histogram width="480" height="300" [data]="data()" [bins]="10" />
  `,
})
export class HistogramUpdate {
  readonly data = signal(times);

  measure(): void {
    const more = Array.from({ length: 100 }, () => 100 + 200 * Math.random() * Math.random());
    this.data.update((data) => [...data, ...more]);
  }
}
