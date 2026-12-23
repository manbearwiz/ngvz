import { DatePipe, DecimalPipe } from '@angular/common';
import { Component } from '@angular/core';
import {
  LineComponent,
  NgvzCrosshairDirective,
  NgvzXTickDirective,
  NgvzYTickDirective,
} from 'ngvz';
import { air } from './air';

@Component({
  selector: 'app-air-details',
  imports: [
    DatePipe,
    DecimalPipe,
    LineComponent,
    NgvzCrosshairDirective,
    NgvzXTickDirective,
    NgvzYTickDirective,
  ],
  template: `
    <ngvz-line #chart [data]="air" utc>
      <ng-container *ngvzXTick="let month of chart">{{ month | date: 'y' : 'UTC' }}</ng-container>
      <ng-container *ngvzYTick="let amount of chart">{{ amount }}</ng-container>
      <div *ngvzCrosshair="let at of chart">
        <strong>{{ at.datum.x | date: 'MMMM y' : 'UTC' }}</strong>
        @for (point of at.points; track point.series) {
          <div>{{ point.value | number: '1.1-1' }} parts per million</div>
        }
      </div>
    </ngvz-line>
  `,
  styles: `
    :host {
      display: block;
      color: light-dark(#666, #aaa);
      --ngvz-color-1: light-dark(#b3202c, #ff7a70);
    }
  `,
})
export class AirDetails {
  readonly air = air;
}
