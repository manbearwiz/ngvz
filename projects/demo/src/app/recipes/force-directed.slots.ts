import { Component } from '@angular/core';
import {
  ForceDirectedComponent,
  NgvzLabelDirective,
  NgvzMarkDirective,
  NgvzTooltipDirective,
} from 'ngvz';
import { friendships, people } from './data';

@Component({
  selector: 'app-force-directed-slots',
  imports: [ForceDirectedComponent, NgvzLabelDirective, NgvzMarkDirective, NgvzTooltipDirective],
  template: `
    <ngvz-force-directed #graph width="400" height="300" [nodes]="people" [links]="friendships">
      <svg:circle
        *ngvzMark="let node of graph"
        [attr.r]="4 + 3 * friends(node.datum.id)"
        [style.fill]="node.color"
      />
      <ng-container *ngvzLabel="let node of graph">
        <svg:tspan dx="8" font-weight="bold">{{ node.datum.id }}</svg:tspan>
      </ng-container>
      <div *ngvzTooltip="let node of graph">
        {{ node.datum.id }} has {{ friends(node.datum.id) }} friends in the {{ node.datum.group }}
      </div>
    </ngvz-force-directed>
  `,
})
export class ForceDirectedSlots {
  readonly friendships = friendships;
  readonly people = people;

  friends(id: string): number {
    return friendships.filter(({ source, target }) => source === id || target === id).length;
  }
}
