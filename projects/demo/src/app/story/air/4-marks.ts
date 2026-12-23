import { DatePipe, DecimalPipe } from '@angular/common';
import { Component } from '@angular/core';
import {
  LineComponent,
  NgvzCrosshairDirective,
  NgvzMarkDirective,
  NgvzXTickDirective,
  NgvzYTickDirective,
} from 'ngvz';
import { air } from './air';

@Component({
  selector: 'app-air-marks',
  imports: [
    DatePipe,
    DecimalPipe,
    LineComponent,
    NgvzCrosshairDirective,
    NgvzMarkDirective,
    NgvzXTickDirective,
    NgvzYTickDirective,
  ],
  template: `
    <ngvz-line #chart [data]="air" utc>
      <svg:g *ngvzMark="let line of chart">
        <path class="line" [attr.d]="line.path" />
        @for (point of line.points; track point.datum) {
          @if (notes.get(point.datum.x.valueOf()); as note) {
            <circle r="3" [attr.cx]="point.x" [attr.cy]="point.y" />
            <text [class]="note.side" [attr.x]="point.x" [attr.y]="point.y - note.above">
              {{ point.value | number: '1.0-0' }} {{ note.text }}
            </text>
          }
        }
      </svg:g>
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

    .line {
      fill: none;
      stroke: var(--ngvz-color-1);
    }

    circle {
      fill: light-dark(#121212, #eee);
    }

    text {
      fill: light-dark(#121212, #eee);
      font:
        italic 0.9375rem Georgia,
        serif;
    }

    .before {
      text-anchor: end;
    }
  `,
})
export class AirMarks {
  readonly air = air;
  readonly notes = new Map([
    [Date.UTC(1958, 2), { text: 'in 1958', side: 'after', above: 28 }],
    [Date.UTC(2013, 4), { text: 'for the first time', side: 'before', above: 12 }],
    [Date.UTC(2026, 4), { text: 'parts per million in 2026', side: 'before', above: 12 }],
  ]);
}
