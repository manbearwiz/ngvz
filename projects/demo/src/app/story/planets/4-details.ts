import { Component } from '@angular/core';
import {
  NgvzLabelDirective,
  NgvzMarkDirective,
  NgvzTooltipDirective,
  NgvzXTickDirective,
  ScatterComponent,
} from 'ngvz';
import { planets } from './planets';

@Component({
  selector: 'app-details-step',
  imports: [
    NgvzLabelDirective,
    NgvzMarkDirective,
    NgvzTooltipDirective,
    NgvzXTickDirective,
    ScatterComponent,
  ],
  template: `
    <ngvz-scatter #chart [data]="planets">
      <svg:circle
        *ngvzMark="let planet of chart"
        class="planet"
        [attr.r]="3 + planet.datum.y / 6"
        [style.fill]="planet.datum.color"
      />
      <ng-container *ngvzLabel="let planet of chart">
        @if (planet.datum.y > 20) {
          <svg:tspan x="0" text-anchor="middle" [attr.y]="planet.datum.y / 6 + 16">
            {{ planet.datum.name }}
          </svg:tspan>
        }
      </ng-container>
      <ng-container *ngvzXTick="let distance of chart">{{ distance }} au</ng-container>
      <div *ngvzTooltip="let planet of chart">
        <strong>{{ planet.datum.name }}</strong> is {{ planet.datum.y }} thousand km wide
      </div>
    </ngvz-scatter>
  `,
  styles: `
    :host {
      display: block;
      padding: 1.5rem;
      border-radius: 1rem;
      background: radial-gradient(circle at 30% 20%, #232d63, #080b1c);
      color: #c7d2fe;
      --ngvz-background: #141a3c;
      --ngvz-color-1: #fbbf24;
    }

    .planet {
      transition: 0.3s;
    }

    .planet:hover {
      scale: 1.2;
      filter: drop-shadow(0 0 8px currentColor);
    }
  `,
})
export class DetailsStep {
  readonly planets = planets;
}
