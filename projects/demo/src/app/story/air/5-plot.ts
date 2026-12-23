import { DatePipe } from '@angular/common';
import { Component } from '@angular/core';
import { scaleLinear, scaleUtc } from 'd3-scale';
import { AxisComponent, NgvzLineDirective, NgvzXTickDirective, PlotComponent } from 'ngvz';
import { years } from './air';

@Component({
  selector: 'app-air-plot',
  imports: [AxisComponent, DatePipe, NgvzLineDirective, NgvzXTickDirective, PlotComponent],
  template: `
    <svg ngvzPlot #plot="ngvzPlot" [xScale]="months" [yScale]="amount">
      <g ngvzAxis="left" class="no-domain" [tickSize]="-plot.width()"></g>
      <g ngvzAxis="bottom" class="no-domain">
        <ng-container *ngvzXTick="let month of plot">
          {{ month | date: 'MMM' : 'UTC' }}
        </ng-container>
      </g>

      @for (year of years; track year.name) {
        <path class="year" [ngvzLine]="year.months" />
      }
    </svg>
  `,
  styles: `
    :host {
      display: block;
      color: light-dark(#666, #aaa);
    }

    .year {
      fill: none;
      stroke: light-dark(#b3202c, #ff7a70);
    }
  `,
})
export class AirPlot {
  readonly years = years;
  readonly months = scaleUtc().domain([Date.UTC(2026, 0), Date.UTC(2026, 11)]);
  readonly amount = scaleLinear().domain([310, 435]);
}
