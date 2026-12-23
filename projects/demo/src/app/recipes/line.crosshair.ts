import { DatePipe, DecimalPipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { ColorPipe, LineComponent, NgvzCrosshairDirective } from 'ngvz';
import { toSeries } from './data';

@Component({
  selector: 'app-line-crosshair',
  imports: [ColorPipe, DatePipe, DecimalPipe, LineComponent, NgvzCrosshairDirective],
  template: `
    <ngvz-line #chart [data]="rates.value()" utc>
      <div *ngvzCrosshair="let at of chart">
        <strong>{{ at.datum.x | date: 'MMMM y' : 'UTC' }}</strong>
        @for (point of at.points; track point.series) {
          <div class="city" [style.border-color]="point.series | ngvzColor">
            {{ point.series }} <span>{{ point.value | number: '1.1' }}%</span>
          </div>
        }
      </div>
    </ngvz-line>
  `,
  styles: `
    .city {
      display: flex;
      justify-content: space-between;
      gap: 1rem;
      margin-top: 0.25rem;
      padding-inline-start: 0.5rem;
      border-inline-start: 3px solid;
      font-variant-numeric: tabular-nums;
    }
  `,
})
export class LineCrosshair {
  readonly rates = httpResource(() => 'data/metro-unemployment.json', { parse: toSeries });
}
