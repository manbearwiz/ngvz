import { httpResource } from '@angular/common/http';
import { Component, computed, signal, viewChild } from '@angular/core';
import { forceCollide, forceSimulation, forceX, forceY } from 'd3-force';
import { scaleLinear } from 'd3-scale';
import { AxisComponent, PlotComponent, TooltipComponent } from 'ngvz';

interface Car {
  name: string;
  mpg: number;
}

/** Fuel efficiency of cars from the 1970s, in miles per gallon. */
@Component({
  selector: 'app-beeswarm-example',
  imports: [AxisComponent, PlotComponent, TooltipComponent],
  template: `
    <svg ngvzPlot [xScale]="mpg">
      <g ngvzAxis="bottom"></g>
      @for (dot of dots(); track dot.car.name) {
        <circle
          [attr.r]="radius"
          [attr.cx]="dot.x"
          [attr.cy]="dot.y"
          (mouseenter)="hovered.set(dot.car)"
          (mouseleave)="hovered.set(null)"
        />
      }
    </svg>

    @if (hovered(); as car) {
      <ngvz-tooltip>{{ car.name }}: {{ car.mpg }} mpg</ngvz-tooltip>
    }
  `,
  styles: `
    svg {
      aspect-ratio: 4;
      padding-inline: 1em;
    }

    circle {
      fill: light-dark(#3178cb, #6aa4ea);
    }

    circle:hover {
      fill: currentColor;
    }
  `,
})
export class BeeswarmExample {
  private readonly cars = httpResource<Car[]>(() => 'data/cars.json', { defaultValue: [] });
  private readonly plot = viewChild.required(PlotComponent);

  readonly radius = 7;
  readonly mpg = scaleLinear().domain([10, 35]);
  readonly hovered = signal<Car | null>(null);

  // The size of the plot is a signal, so the layout follows it.
  readonly dots = computed(() => {
    const plot = this.plot();
    const middle = plot.height() / 2;
    const dots = this.cars.value().map((car) => ({ car, x: plot.x(car.mpg), y: middle }));
    forceSimulation(dots)
      .force(
        'x',
        forceX<(typeof dots)[number]>(({ car }) => plot.x(car.mpg)),
      )
      .force('y', forceY(middle))
      .force('collide', forceCollide(this.radius + 0.5))
      .stop()
      .tick(100);
    return dots;
  });
}
