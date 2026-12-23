import { Component } from '@angular/core';
import {
  NgvzLabelDirective,
  NgvzMarkDirective,
  NgvzTooltipDirective,
  RadialTreeComponent,
} from 'ngvz';
import { animals } from './data';

@Component({
  selector: 'app-radial-tree-slots',
  imports: [NgvzLabelDirective, NgvzMarkDirective, NgvzTooltipDirective, RadialTreeComponent],
  template: `
    <ngvz-radial-tree #tree [data]="animals">
      <svg:rect
        *ngvzMark="let node of tree"
        x="-4"
        y="-4"
        width="8"
        height="8"
        [attr.rx]="node.leaf ? 4 : 0"
        [style.fill]="node.leaf ? 'seagreen' : 'saddlebrown'"
      />
      <ng-container *ngvzLabel="let node of tree">
        <svg:tspan [attr.font-weight]="node.leaf ? null : 'bold'">{{ node.label }}</svg:tspan>
      </ng-container>
      <div *ngvzTooltip="let node of tree">{{ node.datum.id.split('.').join(' › ') }}</div>
    </ngvz-radial-tree>
  `,
  styles: `
    ngvz-radial-tree {
      --ngvz-padding: 5rem; /* room for the labels */
    }
  `,
})
export class RadialTreeSlots {
  readonly animals = animals;
}
