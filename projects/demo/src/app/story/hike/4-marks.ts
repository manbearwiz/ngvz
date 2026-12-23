import { DecimalPipe } from '@angular/common';
import { Component } from '@angular/core';
import {
  AreaComponent,
  NgvzCrosshairDirective,
  NgvzMarkDirective,
  NgvzXTickDirective,
  NgvzYTickDirective,
} from 'ngvz';
import { trail } from './trail';

@Component({
  selector: 'app-hike-marks',
  imports: [
    AreaComponent,
    DecimalPipe,
    NgvzCrosshairDirective,
    NgvzMarkDirective,
    NgvzXTickDirective,
    NgvzYTickDirective,
  ],
  template: `
    <ngvz-area #chart [data]="trail">
      <svg:g *ngvzMark="let mountain of chart">
        <linearGradient id="snow" x2="0" y2="1">
          <stop offset="0.1" stop-color="#fff" />
          <stop offset="0.35" stop-color="#8d7fb5" />
          <stop offset="1" stop-color="#1d1838" />
        </linearGradient>
        <path fill="url(#snow)" [attr.d]="mountain.path" />
      </svg:g>
      <svg:text class="flag" [attr.x]="chart.x(13)" [attr.y]="chart.y(2890)">🚩</svg:text>
      <svg:text class="flag" [attr.x]="chart.x(21)" [attr.y]="chart.y(1190)">⛺</svg:text>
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

    .flag {
      font-size: 1.5rem;
      text-anchor: middle;
    }
  `,
})
export class HikeMarks {
  readonly trail = trail;
}
