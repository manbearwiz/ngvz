import { Component, signal } from '@angular/core';
import { RadialTreeComponent } from 'ngvz';
import { animals } from './data';

@Component({
  selector: 'app-radial-tree-update',
  imports: [RadialTreeComponent],
  template: `
    <button type="button" (click)="add()">Add a fish</button>
    <ngvz-radial-tree [data]="data()" />
  `,
  styles: `
    ngvz-radial-tree {
      --ngvz-padding: 5rem; /* room for the labels */
    }
  `,
})
export class RadialTreeUpdate {
  readonly data = signal(animals);

  add(): void {
    this.data.update((data) => [...data, { id: `animals.fish.new ${data.length}` }]);
  }
}
