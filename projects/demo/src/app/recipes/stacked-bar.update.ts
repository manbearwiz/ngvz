import { Component, signal } from '@angular/core';
import { StackedBarComponent } from 'ngvz';
import { sales } from './data';

@Component({
  selector: 'app-stacked-bar-update',
  imports: [StackedBarComponent],
  template: `
    <button type="button" (click)="randomize()">Randomize</button>
    <ngvz-stacked-bar width="480" height="300" [data]="data()" />
  `,
})
export class StackedBarUpdate {
  readonly data = signal(sales);

  randomize(): void {
    this.data.update((data) =>
      data.map(({ name, values }) => ({
        name,
        values: new Map([...values.keys()].map((key) => [key, Math.round(Math.random() * 50)])),
      })),
    );
  }
}
