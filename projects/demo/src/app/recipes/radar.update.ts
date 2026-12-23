import { Component, signal } from '@angular/core';
import { RadarComponent } from 'ngvz';
import { skills } from './data';

@Component({
  selector: 'app-radar-update',
  imports: [RadarComponent],
  template: `
    <button type="button" (click)="randomize()">Randomize</button>
    <ngvz-radar [data]="data()" [max]="100" />
  `,
})
export class RadarUpdate {
  readonly data = signal(skills);

  randomize(): void {
    this.data.update((data) =>
      data.map(({ name, values }) => ({
        name,
        values: new Map([...values.keys()].map((key) => [key, Math.round(Math.random() * 100)])),
      })),
    );
  }
}
