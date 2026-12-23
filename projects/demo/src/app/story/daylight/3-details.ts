import { DatePipe, DecimalPipe } from '@angular/common';
import { Component } from '@angular/core';
import {
  AreaComponent,
  NgvzCrosshairDirective,
  NgvzXTickDirective,
  NgvzYTickDirective,
} from 'ngvz';
import { daylight } from './sun';

@Component({
  selector: 'app-daylight-details',
  imports: [
    AreaComponent,
    DatePipe,
    DecimalPipe,
    NgvzCrosshairDirective,
    NgvzXTickDirective,
    NgvzYTickDirective,
  ],
  template: `
    <ngvz-area #chart [data]="daylight" utc>
      <ng-container *ngvzXTick="let day of chart">{{ day | date: 'MMM' : 'UTC' }}</ng-container>
      <ng-container *ngvzYTick="let hours of chart">{{ hours }} h</ng-container>
      <div *ngvzCrosshair="let at of chart">
        <strong>{{ at.datum.x | date: 'MMMM d' : 'UTC' }}</strong>
        @for (point of at.points; track point.series) {
          <div>{{ point.value | number: '1.0-1' }} hours of daylight</div>
        }
      </div>
    </ngvz-area>
  `,
  styles: `
    :host {
      display: block;
      color: light-dark(#666, #aaa);
      --ngvz-color-1: #e0b03c;
    }
  `,
})
export class DaylightDetails {
  readonly daylight = daylight;
}
