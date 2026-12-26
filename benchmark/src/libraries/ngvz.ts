import { Component, input } from '@angular/core';
import { BarComponent, LineComponent, NgvzTooltipDirective, ScatterComponent } from 'ngvz';
import { Data } from '../data';

export const providers = [];

export function convert(data: Data) {
  switch (data.type) {
    case 'line':
      return {
        type: data.type,
        data: data.rows.map((row, x) => ({
          x,
          values: new Map(row.map((value, i) => [data.names[i], value])),
        })),
      };
    case 'bar':
      return { type: data.type, data: data.items.map(({ name, value }) => ({ id: name, value })) };
    case 'scatter':
      return { type: data.type, data: data.points };
  }
}

@Component({
  selector: 'app-chart',
  imports: [BarComponent, LineComponent, NgvzTooltipDirective, ScatterComponent],
  styles: `
    :host > * {
      height: 100%;
    }
  `,
  template: `
    @let c = chart();
    @switch (c.type) {
      @case ('line') {
        <ngvz-line [data]="c.data" crosshair />
      }
      @case ('bar') {
        <ngvz-bar #bar [data]="c.data">
          <ng-container *ngvzTooltip="let mark of bar">
            {{ mark.datum.id }}: {{ mark.value }}
          </ng-container>
        </ngvz-bar>
      }
      @case ('scatter') {
        <ngvz-scatter #scatter [data]="c.data">
          <ng-container *ngvzTooltip="let mark of scatter">
            {{ mark.datum.x }}, {{ mark.datum.y }}
          </ng-container>
        </ngvz-scatter>
      }
    }
  `,
})
export class Chart {
  readonly chart = input.required<ReturnType<typeof convert>>();
}
