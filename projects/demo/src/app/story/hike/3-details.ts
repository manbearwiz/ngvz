import { DecimalPipe } from '@angular/common';
import { Component } from '@angular/core';
import {
  AreaComponent,
  NgvzCrosshairDirective,
  NgvzXTickDirective,
  NgvzYTickDirective,
} from 'ngvz';
import { trail } from './trail';

@Component({
  selector: 'app-hike-details',
  imports: [
    AreaComponent,
    DecimalPipe,
    NgvzCrosshairDirective,
    NgvzXTickDirective,
    NgvzYTickDirective,
  ],
  template: `
    <ngvz-area #chart [data]="trail">
      <ng-container *ngvzXTick="let hour of chart">{{ hour }}:00</ng-container>
      <ng-container *ngvzYTick="let height of chart">{{ height | number }} m</ng-container>
      <div *ngvzCrosshair="let at of chart">
        <strong>{{ at.datum.x }}:00</strong> at {{ at.datum.height | number }} m
        @if (at.datum.note; as note) {
          <div>{{ note }}</div>
        }
      </div>
    </ngvz-area>
  `,
  styles: `
    :host {
      display: block;
      padding: 1.5rem;
      border-radius: 1rem;
      background: linear-gradient(#262a58, #a0527c 60%, #f6a96b);
      color: #fff;
      --ngvz-background: #3a2a55;
      --ngvz-color-1: #1d1838;
    }
  `,
})
export class HikeDetails {
  readonly trail = trail;
}
