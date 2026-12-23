import { Component, signal } from '@angular/core';
import {
  GroupedBarComponent,
  NgvzLabelDirective,
  NgvzMarkDirective,
  NgvzTooltipDirective,
  NgvzXTickDirective,
  NgvzYTickDirective,
} from 'ngvz';
import { sales } from './data';

@Component({
  selector: 'app-grouped-bar-slots',
  imports: [
    GroupedBarComponent,
    NgvzLabelDirective,
    NgvzMarkDirective,
    NgvzTooltipDirective,
    NgvzXTickDirective,
    NgvzYTickDirective,
  ],
  template: `
    <ngvz-grouped-bar #chart [data]="sales" (markClick)="selected.set($event.id)">
      <svg:rect
        *ngvzMark="let bar of chart"
        rx="6"
        [attr.width]="bar.width"
        [attr.height]="bar.height"
        [style.fill]="bar.color"
        [style.stroke]="selected() === bar.id ? 'currentColor' : null"
      />
      <ng-container *ngvzLabel="let bar of chart">{{ bar.value }}</ng-container>
      <div *ngvzTooltip="let bar of chart">
        <strong>{{ bar.datum.name }}</strong> sold {{ bar.value }} ({{ bar.series }})
      </div>
      <ng-container *ngvzXTick="let region of chart">{{ icons[region] }} {{ region }}</ng-container>
      <ng-container *ngvzYTick="let value of chart">€{{ value }}k</ng-container>

      <!-- Anything else is drawn in the plot. -->
      <svg:line
        class="target"
        [attr.x2]="chart.width()"
        [attr.y1]="chart.y(25)"
        [attr.y2]="chart.y(25)"
      />
    </ngvz-grouped-bar>
  `,
  styles: `
    .target {
      stroke: currentColor;
      stroke-dasharray: 4;
      pointer-events: none;
    }
  `,
})
export class GroupedBarSlots {
  readonly sales = sales;
  readonly icons: Record<string, string> = { North: '⬆️', East: '➡️', South: '⬇️', West: '⬅️' };
  readonly selected = signal<string | null>(null);
}
