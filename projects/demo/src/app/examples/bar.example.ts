import { Component } from '@angular/core';
import { scaleBand, scaleLinear } from 'd3-scale';
import { AxisComponent, PlotComponent } from 'ngvz';

/** Votes for the lunch of a team. */
@Component({
  selector: 'app-bar-example',
  imports: [AxisComponent, PlotComponent],
  template: `
    <svg ngvzPlot #plot="ngvzPlot" [xScale]="votes" [yScale]="names">
      @for (dish of dishes; track dish.name; let first = $first) {
        <g [class.winner]="first" [style.translate]="'0 ' + plot.y(dish.name) + 'px'">
          <rect rx="3" [attr.width]="plot.x(dish.votes)" [attr.height]="plot.bandHeight()" />
          <text dy="0.32em" [attr.x]="plot.x(dish.votes) + 6" [attr.y]="plot.bandHeight() / 2">
            {{ dish.votes }}
          </text>
        </g>
      }
      <g ngvzAxis="left" class="no-domain" [tickSize]="0" [tickPadding]="8"></g>
    </svg>
  `,
  styles: `
    svg {
      aspect-ratio: 3;
      padding: 0 2em 0 5em;
      font-size: 0.8125rem;
    }

    rect {
      fill: light-dark(#a8c8ef, #2159a5);
    }

    .winner {
      font-weight: bold;

      rect {
        fill: light-dark(#3178cb, #6aa4ea);
      }
    }
  `,
})
export class BarExample {
  readonly dishes = [
    { name: 'Tacos', votes: 14 },
    { name: 'Pizza', votes: 11 },
    { name: 'Ramen', votes: 8 },
    { name: 'Falafel', votes: 5 },
    { name: 'Soup', votes: 2 },
  ];

  readonly votes = scaleLinear().domain([0, 14]);
  readonly names = scaleBand()
    .domain(this.dishes.map(({ name }) => name))
    .padding(0.2);
}
