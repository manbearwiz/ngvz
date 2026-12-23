import { Component } from '@angular/core';
import {
  NgvzLabelDirective,
  NgvzMarkDirective,
  NgvzTooltipDirective,
  SunburstComponent,
} from 'ngvz';
import { disk } from './data';

@Component({
  selector: 'app-sunburst-slots',
  imports: [NgvzLabelDirective, NgvzMarkDirective, NgvzTooltipDirective, SunburstComponent],
  template: `
    <ngvz-sunburst #chart width="400" height="400" [data]="disk">
      <svg:path
        *ngvzMark="let arc of chart"
        stroke="white"
        stroke-width="3"
        [attr.d]="arc.path"
        [style.fill]="arc.color"
      />
      <ng-container *ngvzLabel="let arc of chart">
        <!-- Only where there is room. -->
        @if (arc.endAngle - arc.startAngle > 0.3) {
          {{ arc.datum.name }}
        }
      </ng-container>
      <div *ngvzTooltip="let arc of chart">
        <strong>{{ arc.datum.name }}</strong> takes {{ arc.value }} GB
      </div>
    </ngvz-sunburst>
    <button type="button" [disabled]="!chart.focus()" (click)="chart.focus.set(null)">
      {{ chart.focus()?.data?.name ?? 'Click to zoom' }}
    </button>
  `,
})
export class SunburstSlots {
  readonly disk = disk;
}
