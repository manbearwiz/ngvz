import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { HistogramComponent } from 'ngvz';

/** Unemployment rate of each US county in August 2016, in percent. */
@Component({
  selector: 'app-histogram-example',
  imports: [HistogramComponent],
  template: `<ngvz-histogram width="960" height="500" [data]="rates.value()" />`,
})
export class HistogramExample {
  readonly rates = httpResource<number[]>(() => 'data/unemployment.json');
}
