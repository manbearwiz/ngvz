import { httpResource } from '@angular/common/http';
import { Component, computed, signal } from '@angular/core';
import { AreaComponent } from 'ngvz';
import { toSeries } from './data';

@Component({
  selector: 'app-area-update',
  imports: [AreaComponent],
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
    <ngvz-area width="480" height="300" [data]="data()" [margin]="margin" stacked utc />
  `,
})
export class AreaUpdate {
  readonly unemployed = httpResource(() => 'data/industry-unemployment.json', { parse: toSeries });
  readonly margin = { top: 20, right: 170, bottom: 30, left: 40 };
  readonly since = signal(2000);

  readonly data = computed(() =>
    this.unemployed.value()?.filter(({ x }) => x >= new Date(Date.UTC(this.since(), 0))),
  );
}
