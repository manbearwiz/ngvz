import { DatePipe, DecimalPipe } from '@angular/common';
import { Component } from '@angular/core';
import {
  AreaComponent,
  NgvzCrosshairDirective,
  NgvzMarkDirective,
  NgvzXTickDirective,
  NgvzYTickDirective,
} from 'ngvz';
import { daylight, longest, shortest } from './sun';

@Component({
  selector: 'app-daylight-marks',
  imports: [
    AreaComponent,
    DatePipe,
    DecimalPipe,
    NgvzCrosshairDirective,
    NgvzMarkDirective,
    NgvzXTickDirective,
    NgvzYTickDirective,
  ],
  template: `
    <ngvz-area #chart [data]="daylight" utc>
      <svg:g *ngvzMark="let year of chart">
        <path class="year" [attr.d]="year.path" />
        @for (point of year.points; track point.datum) {
          @if (notes.get(point.datum.x.valueOf()); as note) {
            <circle r="3" [attr.cx]="point.x" [attr.cy]="point.y1" />
            <text [attr.x]="point.x" [attr.y]="point.y1 + note.below">
              {{ note.text }}, {{ point.value | number: '1.0-1' }} hours
            </text>
          }
        }
      </svg:g>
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

    .year {
      fill: #fbe9b7;
    }

    circle {
      fill: #d1495b;
    }

    text {
      fill: light-dark(#121212, #eee);
      font:
        italic 0.9375rem Georgia,
        serif;
      text-anchor: middle;
    }

    text:last-of-type {
      fill: #121212;
      text-anchor: end;
    }
  `,
})
export class DaylightMarks {
  readonly daylight = daylight;
  readonly notes = new Map([
    [longest.valueOf(), { text: 'The longest day', below: -10 }],
    [shortest.valueOf(), { text: 'The shortest', below: 24 }],
  ]);
}
