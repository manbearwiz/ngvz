import { Component, computed, viewChild } from '@angular/core';
import { scaleLinear, scalePoint } from 'd3-scale';
import { curveBumpX, line } from 'd3-shape';
import { AxisComponent, ColorPipe, OrdinalColorScale, PlotComponent } from 'ngvz';

/** Teams of a league after each round, from first to last. */
const standings = [
  ['Owls', 'Bears', 'Foxes', 'Hawks', 'Wolves', 'Seals'],
  ['Bears', 'Owls', 'Hawks', 'Foxes', 'Wolves', 'Seals'],
  ['Bears', 'Hawks', 'Owls', 'Wolves', 'Foxes', 'Seals'],
  ['Hawks', 'Bears', 'Wolves', 'Owls', 'Seals', 'Foxes'],
  ['Hawks', 'Wolves', 'Bears', 'Seals', 'Owls', 'Foxes'],
  ['Wolves', 'Hawks', 'Seals', 'Bears', 'Foxes', 'Owls'],
  ['Wolves', 'Seals', 'Hawks', 'Foxes', 'Bears', 'Owls'],
  ['Seals', 'Wolves', 'Foxes', 'Hawks', 'Bears', 'Owls'],
];

@Component({
  selector: 'app-bump-example',
  imports: [AxisComponent, ColorPipe, PlotComponent],
  providers: [OrdinalColorScale],
  template: `
    <svg ngvzPlot #plot="ngvzPlot" [xScale]="rounds" [yScale]="ranks">
      <g ngvzAxis="bottom" class="no-domain" [tickSize]="0" [tickPadding]="20"></g>
      @for (team of teams(); track team.name) {
        <g class="team" [style.color]="team.name | ngvzColor">
          <path [attr.d]="team.path" />
          @for (rank of team.ranks; track $index) {
            <g [style.translate]="plot.x('Round ' + ($index + 1)) + 'px ' + plot.y(rank) + 'px'">
              <circle r="11" />
              <text class="rank">{{ rank }}</text>
            </g>
          }
          <text class="name" [attr.x]="plot.width() + 18" [attr.y]="plot.y(team.last)">
            {{ team.name }}
          </text>
        </g>
      }
    </svg>
  `,
  styles: `
    svg {
      aspect-ratio: 5 / 2;
      min-height: 14rem;
      padding: 1.5em 6em 4em 2em;
    }

    .team {
      transition: opacity 0.2s;
    }

    svg:has(.team:hover) .team:not(:hover) {
      opacity: 0.15;
    }

    path {
      fill: none;
      stroke: currentColor;
      stroke-width: 5;
    }

    text {
      dominant-baseline: central;
    }

    .rank {
      fill: var(--ngvz-background, Canvas);
      font-weight: 700;
      text-anchor: middle;
    }

    .name {
      fill: CanvasText;
      font-size: 0.8125rem;
    }
  `,
})
export class BumpExample {
  private readonly plot = viewChild.required(PlotComponent);

  readonly rounds = scalePoint().domain(standings.map((_, i) => `Round ${i + 1}`));
  // The first is at the top.
  readonly ranks = scaleLinear().domain([standings[0].length, 1]);

  readonly teams = computed(() => {
    const plot = this.plot();
    const path = line<number>()
      .x((_, i) => plot.x(`Round ${i + 1}`))
      .y((rank) => plot.y(rank))
      .curve(curveBumpX);
    return standings[0].map((name) => {
      const ranks = standings.map((teams) => teams.indexOf(name) + 1);
      return { name, ranks, last: ranks[ranks.length - 1], path: path(ranks) };
    });
  });
}
