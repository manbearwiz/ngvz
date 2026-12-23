import { Component, signal } from '@angular/core';
import {
  NgvzLabelDirective,
  NgvzMarkDirective,
  NgvzTooltipDirective,
  NgvzXTickDirective,
  NgvzYTickDirective,
  StackedBarComponent,
} from 'ngvz';
import { sales } from './data';

@Component({
  selector: 'app-stacked-bar-slots',
  imports: [
    NgvzLabelDirective,
    NgvzMarkDirective,
    NgvzTooltipDirective,
    NgvzXTickDirective,
    NgvzYTickDirective,
    StackedBarComponent,
  ],
  template: `
    <ngvz-stacked-bar
      #chart
      width="480"
      height="300"
      [data]="sales"
      (markClick)="selected.set($event.id)"
    >
      <svg:rect
        *ngvzMark="let bar of chart"
        rx="6"
        [attr.width]="bar.width"
        [attr.height]="bar.height"
        [style.fill]="bar.color"
        [style.stroke]="selected() === bar.id ? 'currentColor' : null"
      />
      <ng-container *ngvzLabel="let bar of chart">
        <svg:tspan fill="black">{{ bar.series }}: {{ bar.value }}</svg:tspan>
      </ng-container>
      <div *ngvzTooltip="let bar of chart">
        <strong>{{ bar.datum.name }}</strong> sold {{ bar.value }} ({{ bar.series }})
      </div>
      <ng-container *ngvzXTick="let region of chart">{{ icons[region] }} {{ region }}</ng-container>
      <ng-container *ngvzYTick="let value of chart">€{{ value }}k</ng-container>
    </ngvz-stacked-bar>
  `,
})
export class StackedBarSlots {
  readonly sales = sales;
  readonly icons: Record<string, string> = { North: '⬆️', East: '➡️', South: '⬇️', West: '⬅️' };
  readonly selected = signal<string | null>(null);
}
