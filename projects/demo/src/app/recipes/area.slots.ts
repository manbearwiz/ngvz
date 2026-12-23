import { DatePipe, DecimalPipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, signal } from '@angular/core';
import {
  AreaComponent,
  NgvzLabelDirective,
  NgvzMarkDirective,
  NgvzTooltipDirective,
  NgvzXTickDirective,
  NgvzYTickDirective,
} from 'ngvz';
import { toSeries } from './data';

@Component({
  selector: 'app-area-slots',
  imports: [
    AreaComponent,
    DatePipe,
    DecimalPipe,
    NgvzLabelDirective,
    NgvzMarkDirective,
    NgvzTooltipDirective,
    NgvzXTickDirective,
    NgvzYTickDirective,
  ],
  template: `
    <ngvz-area
      #chart
      width="480"
      height="300"
      [data]="unemployed.value()"
      [margin]="margin"
      stacked
      utc
      (markClick)="selected.set($event.series)"
    >
      <svg:path
        *ngvzMark="let area of chart"
        [attr.d]="area.path"
        [style.fill]="area.color"
        [style.fill-opacity]="selected() === area.series ? 1 : 0.6"
        [style.stroke]="area.color"
      />
      <ng-container *ngvzLabel="let area of chart">
        @if (selected() === area.series) {
          <svg:tspan font-weight="bold">{{ area.series }}</svg:tspan>
        }
      </ng-container>
      <div *ngvzTooltip="let area of chart">
        <strong>{{ area.series }}</strong>: {{ area.points.at(-1)?.value | number }} thousand people
      </div>
      <ng-container *ngvzXTick="let date of chart">{{ date | date: "''yy" : 'UTC' }}</ng-container>
      <ng-container *ngvzYTick="let count of chart">{{ count / 1000 }}M</ng-container>
    </ngvz-area>
  `,
})
export class AreaSlots {
  readonly unemployed = httpResource(() => 'data/industry-unemployment.json', { parse: toSeries });
  readonly margin = { top: 20, right: 170, bottom: 30, left: 40 };
  readonly selected = signal('Construction');
}
