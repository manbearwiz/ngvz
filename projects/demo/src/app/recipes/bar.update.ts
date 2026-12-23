import { Component, signal } from '@angular/core';
import { BarComponent } from 'ngvz';
import { fruits } from './data';

@Component({
  selector: 'app-bar-update',
  imports: [BarComponent],
  template: `
    <button type="button" (click)="randomize()">Randomize</button>
    <ngvz-bar [data]="data()" />
  `,
})
export class BarUpdate {
  readonly data = signal(fruits);

  /** Values below zero go down. */
  randomize(): void {
    this.data.update((data) =>
      data.map((fruit) => ({ ...fruit, value: Math.round(Math.random() * 30) - 10 })),
    );
  }
}
