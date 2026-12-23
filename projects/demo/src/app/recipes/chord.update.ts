import { Component, signal } from '@angular/core';
import { ChordComponent } from 'ngvz';
import { moves } from './data';

@Component({
  selector: 'app-chord-update',
  imports: [ChordComponent],
  template: `
    <button type="button" (click)="randomize()">Randomize</button>
    <ngvz-chord width="400" height="400" [data]="data()" [tickStep]="10" />
  `,
})
export class ChordUpdate {
  readonly data = signal(moves);

  randomize(): void {
    this.data.update((data) => data.map((row) => row.map(() => 10 + Math.random() * 90)));
  }
}
