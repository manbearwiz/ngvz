import { Component, signal } from '@angular/core';
import { GroupedBarComponent } from 'ngvz';
import { sales } from './data';

@Component({
  selector: 'app-grouped-bar-update',
  imports: [GroupedBarComponent],
  template: `
    <button type="button" (click)="randomize()">Randomize</button>
    <ngvz-grouped-bar width="480" height="300" [data]="data()" />
  `,
})
export class GroupedBarUpdate {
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
