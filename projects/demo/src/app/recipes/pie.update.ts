import { Component, signal } from '@angular/core';
import { PieComponent } from 'ngvz';
import { fruits } from './data';

@Component({
  selector: 'app-pie-update',
  imports: [PieComponent],
  template: `
    <label>
      Apples
      <input
        #apples
        type="range"
        max="50"
        [value]="data()[0].value"
        (input)="setApples(apples.valueAsNumber)"
      />
    </label>
    <ngvz-pie width="400" height="400" [data]="data()" />
  `,
})
export class PieUpdate {
  readonly data = signal(fruits);

  setApples(value: number): void {
    this.data.update(([apples, ...others]) => [{ ...apples, value }, ...others]);
  }
}
