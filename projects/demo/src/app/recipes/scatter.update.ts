import { Component, signal } from '@angular/core';
import { ScatterComponent } from 'ngvz';
import { planets } from './data';

@Component({
  selector: 'app-scatter-update',
  imports: [ScatterComponent],
  template: `
    <button type="button" (click)="add()">Discover a planet</button>
    <ngvz-scatter width="480" height="300" [data]="data()" />
  `,
})
export class ScatterUpdate {
  readonly data = signal(planets);

  add(): void {
    const planet = { name: 'New', type: 'rocky', x: Math.random() * 30, y: Math.random() * 120 };
    this.data.update((data) => [...data, planet]);
  }
}
