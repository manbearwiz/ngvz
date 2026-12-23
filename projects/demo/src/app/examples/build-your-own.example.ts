import { Component, computed, input } from '@angular/core';
import { scaleBand, scaleLinear } from 'd3-scale';
import { symbolCircle, symbolDiamond, symbolStar } from 'd3-shape';
import {
  AxisComponent,
  FillOrdinalDirective,
  NgvzTickDirective,
  OrdinalColorScale,
  SymbolDirective,
  TransformDirective,
} from 'ngvz';

interface Player {
  name: string;
  team: string;
  points: number;
}

@Component({
  selector: 'app-lollipop',
  imports: [
    AxisComponent,
    FillOrdinalDirective,
    NgvzTickDirective,
    SymbolDirective,
    TransformDirective,
  ],
  // Gives the chart its own mapping of keys to colors.
  providers: [OrdinalColorScale],
  template: `
    <svg [attr.viewBox]="[0, 0, width() + 60, height() + 50]">
      <g ngvzTransform [translateX]="40" [translateY]="20">
        <g ngvz-axis position="left" [scale]="y()">
          <ng-container *ngvzTick="let points">{{ points }} pts</ng-container>
        </g>
        <g ngvz-axis position="bottom" [scale]="x()" ngvzTransform [translateY]="height()"></g>

        @for (mark of marks(); track mark.name) {
          <g ngvzTransform [translateX]="mark.x">
            <line stroke="currentColor" [attr.y1]="height()" [attr.y2]="mark.y"></line>
            <path
              [ngvzSymbol]="mark"
              [symbolType]="symbols[$index] ?? circle"
              [symbolSize]="400"
              [ngvzFillOrdinal]="mark.team"
              ngvzTransform
              [translateY]="mark.y"
            >
              <title>{{ mark.team }}</title>
            </path>
          </g>
        }
      </g>
    </svg>
  `,
})
export class LollipopChart {
  readonly data = input.required<readonly Player[]>();
  readonly width = input(600);
  readonly height = input(280);

  /** The best two get a special symbol. */
  protected readonly symbols = [symbolStar, symbolDiamond];
  protected readonly circle = symbolCircle;

  private readonly sorted = computed(() => [...this.data()].sort((a, b) => b.points - a.points));

  protected readonly x = computed(() =>
    scaleBand()
      .domain(this.sorted().map(({ name }) => name))
      .range([0, this.width()]),
  );

  protected readonly y = computed(() =>
    scaleLinear()
      .domain([0, Math.max(...this.data().map(({ points }) => points))])
      .range([this.height(), 0])
      .nice(),
  );

  protected readonly marks = computed(() =>
    this.sorted().map((player) => ({
      ...player,
      x: (this.x()(player.name) ?? 0) + this.x().bandwidth() / 2,
      y: this.y()(player.points),
    })),
  );
}

@Component({
  selector: 'app-build-your-own-example',
  imports: [LollipopChart],
  template: `<app-lollipop [data]="players" />`,
})
export class BuildYourOwnExample {
  readonly players: Player[] = [
    { name: 'Mia', team: 'Red', points: 34 },
    { name: 'Noah', team: 'Blue', points: 28 },
    { name: 'Lena', team: 'Red', points: 21 },
    { name: 'Omar', team: 'Green', points: 41 },
    { name: 'Yuki', team: 'Blue', points: 17 },
    { name: 'Zoe', team: 'Green', points: 25 },
  ];
}
