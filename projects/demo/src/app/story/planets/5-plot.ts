import { Component } from '@angular/core';
import { scaleLog } from 'd3-scale';
import { PlotComponent } from 'ngvz';
import { planets } from './planets';

@Component({
  selector: 'app-plot-step',
  imports: [PlotComponent],
  template: `
    <svg ngvzPlot #plot="ngvzPlot" [xScale]="distance">
      <g [style.translate]="'0 ' + plot.height() / 2 + 'px'">
        <circle class="sun" r="12" />
        @for (planet of planets; track planet.name) {
          @let orbit = plot.x(planet.x);
          @let radius = 2 + planet.y ** 0.5;
          <circle class="orbit" [attr.r]="orbit" />
          <circle [attr.cx]="orbit" [attr.r]="radius" [style.fill]="planet.color" />
          <text [attr.x]="orbit" [attr.y]="$even ? 32 : -24">{{ planet.name }}</text>
        }
      </g>
    </svg>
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
      overflow: hidden;
    }

    text {
      text-anchor: middle;
    }

    .sun {
      fill: #fde68a;
      filter: drop-shadow(0 0 12px #f59e0b);
    }

    .orbit {
      fill: none;
      stroke: currentColor;
      stroke-opacity: 0.25;
    }
  `,
})
export class PlotStep {
  readonly planets = planets;
  readonly distance = scaleLog().domain([0.15, 32]);
}
