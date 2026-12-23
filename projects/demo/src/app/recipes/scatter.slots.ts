import { Component } from '@angular/core';
import {
  NgvzLabelDirective,
  NgvzMarkDirective,
  NgvzTooltipDirective,
  NgvzXTickDirective,
  NgvzYTickDirective,
  ScatterComponent,
} from 'ngvz';
import { planets } from './data';

@Component({
  selector: 'app-scatter-slots',
  imports: [
    NgvzLabelDirective,
    NgvzMarkDirective,
    NgvzTooltipDirective,
    NgvzXTickDirective,
    NgvzYTickDirective,
    ScatterComponent,
  ],
  template: `
    <ngvz-scatter #chart [data]="planets">
      <svg:circle
        *ngvzMark="let planet of chart"
        fill="orange"
        fill-opacity="0.7"
        [attr.r]="4 + planet.datum.y / 10"
      />
      <ng-container *ngvzLabel="let planet of chart">
        @if (planet.datum.type === 'giant') {
          <svg:tspan [attr.x]="planet.datum.y / 10 + 8">{{ planet.datum.name }}</svg:tspan>
        }
      </ng-container>
      <div *ngvzTooltip="let planet of chart">
        <strong>{{ planet.datum.name }}</strong> is {{ planet.datum.x }} au from the sun
      </div>
      <ng-container *ngvzXTick="let distance of chart">
        @if (distance % 10 === 0) {
          {{ distance }} au
        }
      </ng-container>
      <ng-container *ngvzYTick="let diameter of chart">{{ diameter }}k</ng-container>
    </ngvz-scatter>
  `,
  styles: `
    ngvz-scatter {
      --ngvz-padding: 1.5em 5em 2.5em 3.5em; /* room for the names on the right */
    }
  `,
})
export class ScatterSlots {
  readonly planets = planets;
}
