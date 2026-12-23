import { Component, signal } from '@angular/core';
import { RadialTreeComponent } from 'ngvz';
import { animals } from './data';

@Component({
  selector: 'app-radial-tree-update',
  imports: [RadialTreeComponent],
  template: `
    <button type="button" (click)="add()">Add a fish</button>
    <ngvz-radial-tree width="400" height="400" [data]="data()" [labelMargin]="70" />
  `,
})
export class RadialTreeUpdate {
  readonly data = signal(animals);

  add(): void {
    this.data.update((data) => [...data, { id: `animals.fish.new ${data.length}` }]);
  }
}
