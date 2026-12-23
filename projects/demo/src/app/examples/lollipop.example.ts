import { Component, computed, signal } from '@angular/core';
import { scaleLinear, scalePoint } from 'd3-scale';
import {
  AxisComponent,
  ColorPipe,
  LegendComponent,
  NgvzYTickDirective,
  OrdinalColorScale,
  PlotComponent,
} from 'ngvz';

@Component({
  selector: 'app-lollipop-example',
  imports: [AxisComponent, ColorPipe, LegendComponent, NgvzYTickDirective, PlotComponent],
  // Gives the chart its own mapping of keys to colors.
  providers: [OrdinalColorScale],
  template: `
    <label>
      <input #sort type="checkbox" (change)="byPoints.set(sort.checked)" />
      Best player first
    </label>
    <ngvz-legend [keys]="['Owls', 'Bears', 'Foxes']" />

    <svg ngvzPlot #plot="ngvzPlot" [xScale]="names()" [yScale]="points">
      <g ngvzAxis="bottom"></g>
      <g ngvzAxis="left" class="no-domain" [tickSize]="-plot.width()">
        <ng-container *ngvzYTick="let points of plot">{{ points }} pts</ng-container>
      </g>
      @for (player of players; track player.name) {
        <g class="player" [style.translate]="plot.x(player.name) + 'px'">
          <line [attr.y1]="plot.height()" [attr.y2]="plot.y(player.points)" />
          <circle r="8" [attr.cy]="plot.y(player.points)" [style.fill]="player.team | ngvzColor" />
        </g>
      }
    </svg>
  `,
  styles: `
    svg {
      aspect-ratio: 5 / 2;
    }

    .player {
      transition: translate 0.5s;
    }

    line {
      stroke: currentColor;
    }
  `,
})
export class LollipopExample {
  readonly players = [
    { name: 'Mia', team: 'Owls', points: 34 },
    { name: 'Noah', team: 'Bears', points: 28 },
    { name: 'Lena', team: 'Owls', points: 21 },
    { name: 'Omar', team: 'Foxes', points: 41 },
    { name: 'Yuki', team: 'Bears', points: 17 },
    { name: 'Zoe', team: 'Foxes', points: 25 },
  ];
  readonly byPoints = signal(false);

  readonly points = scaleLinear().domain([0, 45]);
  readonly names = computed(() => {
    const sorted = [...this.players].sort((a, b) => (this.byPoints() ? b.points - a.points : 0));
    return scalePoint()
      .domain(sorted.map(({ name }) => name))
      .padding(0.5);
  });
}
