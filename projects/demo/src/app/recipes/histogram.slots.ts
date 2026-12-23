import { Component } from '@angular/core';
import {
  HistogramComponent,
  NgvzLabelDirective,
  NgvzMarkDirective,
  NgvzTooltipDirective,
  NgvzXTickDirective,
} from 'ngvz';
import { times } from './data';

@Component({
  selector: 'app-histogram-slots',
  imports: [
    HistogramComponent,
    NgvzLabelDirective,
    NgvzMarkDirective,
    NgvzTooltipDirective,
    NgvzXTickDirective,
  ],
  template: `
    <ngvz-histogram #chart width="480" height="300" [data]="times" [bins]="10">
      <svg:rect
        *ngvzMark="let bin of chart"
        rx="3"
        [attr.width]="bin.width"
        [attr.height]="bin.height"
        [style.fill]="bin.range[0] < 200 ? 'seagreen' : 'crimson'"
      />
      <ng-container *ngvzLabel="let bin of chart">
        <svg:tspan font-weight="bold">{{ bin.values.length }}×</svg:tspan>
      </ng-container>
      <div *ngvzTooltip="let bin of chart">
        {{ bin.range[0] }} to {{ bin.range[1] }} ms: {{ bin.values.join(', ') }}
      </div>
      <ng-container *ngvzXTick="let value of chart">{{ value / 1000 }} s</ng-container>
    </ngvz-histogram>
  `,
})
export class HistogramSlots {
  readonly times = times;
}
