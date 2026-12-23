import { Component, signal } from '@angular/core';
import { scaleLog } from 'd3-scale';
import { PlotComponent, TooltipComponent } from 'ngvz';
import { Planet, planets } from './planets';

@Component({
  selector: 'app-solar-system',
  imports: [PlotComponent, TooltipComponent],
  template: `
    <svg ngvzPlot #plot="ngvzPlot" [xScale]="distance">
      <g [style.translate]="plot.width() / 2 + 'px ' + plot.height() / 2 + 'px'">
        <circle class="sun" r="12" />
        @for (planet of planets; track planet.name) {
          @let orbit = plot.x(planet.x) / 2;
          @let radius = 2 + planet.y ** 0.5;
          <circle class="orbit" [attr.r]="orbit" />
          <g class="planet" [style.animation-duration.s]="12 * planet.x ** 0.6">
            <circle
              [attr.cx]="orbit"
              [attr.r]="radius"
              [style.fill]="planet.color"
              (mouseenter)="hovered.set(planet)"
              (mouseleave)="hovered.set(null)"
            />
            @if (planet.name === 'Saturn') {
              <ellipse class="ring" [attr.cx]="orbit" [attr.rx]="radius * 1.6" ry="4" />
            }
          </g>
        }
      </g>
    </svg>

    @if (hovered(); as planet) {
      <ngvz-tooltip>
        <strong>{{ planet.name }}</strong> is {{ planet.x }} au from the sun
      </ngvz-tooltip>
    }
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

    svg {
      aspect-ratio: 1;
      width: auto;
      max-width: 100%;
      height: 60vh;
      margin: auto;
      padding: 1em;
      box-sizing: border-box;
    }

    .sun {
      fill: #fde68a;
      filter: drop-shadow(0 0 12px #f59e0b);
    }

    .orbit,
    .ring {
      fill: none;
      stroke: currentColor;
      stroke-opacity: 0.25;
      pointer-events: none;
    }

    .ring {
      stroke-opacity: 0.8;
      stroke-width: 2;
    }

    .planet {
      animation: orbit linear -50s infinite;
    }

    svg:has(.planet:hover) .planet {
      animation-play-state: paused;
    }

    @keyframes orbit {
      to {
        rotate: 1turn;
      }
    }

    @media (prefers-reduced-motion) {
      .planet {
        animation-play-state: paused;
      }
    }
  `,
})
export class SolarSystem {
  readonly planets = planets;
  readonly distance = scaleLog().domain([0.15, 32]);
  readonly hovered = signal<Planet | null>(null);
}
