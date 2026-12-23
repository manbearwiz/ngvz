import { DatePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, signal } from '@angular/core';
import {
  LineComponent,
  NgvzLabelDirective,
  NgvzMarkDirective,
  NgvzTooltipDirective,
  NgvzXTickDirective,
  NgvzYTickDirective,
} from 'ngvz';
import { toSeries } from './data';

@Component({
  selector: 'app-line-slots',
  imports: [
    DatePipe,
    LineComponent,
    NgvzLabelDirective,
    NgvzMarkDirective,
    NgvzTooltipDirective,
    NgvzXTickDirective,
    NgvzYTickDirective,
  ],
  template: `
    <ngvz-line
      #chart
      width="480"
      height="300"
      [data]="rates.value()"
      utc
      (markHover)="hovered.set($event?.series)"
    >
      <svg:g
        *ngvzMark="let line of chart"
        fill="none"
        [style.stroke]="line.color"
        [style.opacity]="!hovered() || hovered() === line.series ? 1 : 0.2"
      >
        <path stroke-width="1.5" [attr.d]="line.path" />
        <!-- Invisible, but easier to point at. -->
        <path stroke="transparent" stroke-width="12" [attr.d]="line.path" />
      </svg:g>
      <ng-container *ngvzLabel="let line of chart">
        @if (hovered() === line.series) {
          <svg:tspan font-weight="bold">{{ line.points.at(-1)?.value }}%</svg:tspan>
        }
      </ng-container>
      <div *ngvzTooltip="let line of chart">
        <strong>{{ line.series }}</strong> since
        {{ line.points[0].datum.x | date: 'MMMM y' : 'UTC' }}
      </div>
      <ng-container *ngvzXTick="let date of chart">{{ date | date: "''yy" : 'UTC' }}</ng-container>
      <ng-container *ngvzYTick="let rate of chart">{{ rate }}%</ng-container>
    </ngvz-line>
  `,
})
export class LineSlots {
  readonly rates = httpResource(() => 'data/metro-unemployment.json', { parse: toSeries });
  readonly hovered = signal<string | undefined>(undefined);
}
