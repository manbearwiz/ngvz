import { DatePipe } from '@angular/common';
import { Component } from '@angular/core';
import { scaleLinear, scaleUtc } from 'd3-scale';
import { AxisComponent, NgvzAreaDirective, NgvzXTickDirective, PlotComponent } from 'ngvz';
import { days, osloLight } from './sun';

@Component({
  selector: 'app-daylight-plot',
  imports: [AxisComponent, DatePipe, NgvzAreaDirective, NgvzXTickDirective, PlotComponent],
  template: `
    <svg ngvzPlot #plot="ngvzPlot" [xScale]="year" [yScale]="hours">
      <rect class="night" [attr.width]="plot.width()" [attr.height]="plot.height()" />
      <path class="day" [ngvzArea]="light" />

      @for (hour of [6, 12, 18]; track hour) {
        <line [attr.x2]="plot.width()" [attr.y1]="plot.y(hour)" [attr.y2]="plot.y(hour)" />
        <text class="hour" x="-8" dy="0.32em" [attr.y]="plot.y(hour)">{{ hour }}:00</text>
      }
      <g ngvzAxis="bottom" class="no-domain">
        <ng-container *ngvzXTick="let day of plot">{{ day | date: 'MMM' : 'UTC' }}</ng-container>
      </g>
    </svg>
  `,
  styles: `
    :host {
      display: block;
      color: light-dark(#666, #aaa);
    }

    .night {
      fill: #1f2a44;
    }

    .day {
      fill: #fbf0d5;
    }

    line {
      stroke: #808080;
      stroke-opacity: 0.3;
    }

    .hour {
      text-anchor: end;
    }
  `,
})
export class DaylightPlot {
  readonly light = osloLight;
  readonly year = scaleUtc().domain([days[0], days[364]]);
  /** From midnight at the top to midnight at the bottom. */
  readonly hours = scaleLinear().domain([24, 0]);
}
