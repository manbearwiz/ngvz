import { httpResource } from '@angular/common/http';
import { Component, computed, signal } from '@angular/core';
import { LineComponent } from 'ngvz';
import { toSeries } from './data';

@Component({
  selector: 'app-line-update',
  imports: [LineComponent],
  template: `
    <label>
      Since
      <input
        #year
        type="range"
        min="2000"
        max="2009"
        [value]="since()"
        (input)="since.set(year.valueAsNumber)"
      />
      {{ since() }}
    </label>
    <ngvz-line width="480" height="300" [data]="data()" utc />
  `,
})
export class LineUpdate {
  readonly rates = httpResource(() => 'data/metro-unemployment.json', { parse: toSeries });
  readonly since = signal(2000);

  readonly data = computed(() =>
    this.rates.value()?.filter(({ x }) => x >= new Date(Date.UTC(this.since(), 0))),
  );
}
