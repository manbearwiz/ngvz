import { Component, signal } from '@angular/core';
import { ForceDirectedComponent } from 'ngvz';
import { friendships, people } from './data';

@Component({
  selector: 'app-force-directed-update',
  imports: [ForceDirectedComponent],
  template: `
    <button type="button" (click)="add()">Add a friend of Ada</button>
    <ngvz-force-directed width="400" height="300" [nodes]="nodes()" [links]="links()" />
  `,
})
export class ForceDirectedUpdate {
  readonly nodes = signal(people);
  readonly links = signal(friendships);

  add(): void {
    const id = `Friend ${this.nodes().length}`;
    this.nodes.update((nodes) => [...nodes, { id, group: 'New' }]);
    this.links.update((links) => [...links, { source: 'Ada', target: id }]);
  }
}
