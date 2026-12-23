import { Component, computed, signal } from '@angular/core';
import { BubbleComponent } from 'ngvz';
import { languages } from './data';

@Component({
  selector: 'app-bubble-update',
  imports: [BubbleComponent],
  template: `
    <label>
      Since
      <input
        #year
        type="range"
        min="1991"
        max="2015"
        [value]="until()"
        (input)="until.set(year.valueAsNumber)"
      />
      until {{ until() }}
    </label>
    <ngvz-bubble width="400" height="400" [nodes]="nodes()" />
  `,
})
export class BubbleUpdate {
  readonly until = signal(2015);
  readonly nodes = computed(() => languages.filter(({ since }) => since <= this.until()));
}
