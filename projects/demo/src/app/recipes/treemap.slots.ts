import { Component } from '@angular/core';
import {
  NgvzLabelDirective,
  NgvzMarkDirective,
  NgvzTooltipDirective,
  TreemapComponent,
} from 'ngvz';
import { disk } from './data';

@Component({
  selector: 'app-treemap-slots',
  imports: [NgvzLabelDirective, NgvzMarkDirective, NgvzTooltipDirective, TreemapComponent],
  template: `
    <ngvz-treemap #chart width="480" height="300" [nodes]="disk" [innerPadding]="4">
      <svg:rect
        *ngvzMark="let leaf of chart"
        rx="8"
        [attr.width]="leaf.width"
        [attr.height]="leaf.height"
        [style.fill]="leaf.color"
      />
      <ng-container *ngvzLabel="let leaf of chart">
        <svg:tspan x="10" y="22" font-size="14" font-weight="bold">{{ leaf.datum.name }}</svg:tspan>
        <svg:tspan x="10" dy="1.4em">{{ leaf.value }} GB</svg:tspan>
      </ng-container>
      <div *ngvzTooltip="let leaf of chart">{{ leaf.id.split('.').join(' › ') }}</div>
    </ngvz-treemap>
  `,
})
export class TreemapSlots {
  readonly disk = disk;
}
