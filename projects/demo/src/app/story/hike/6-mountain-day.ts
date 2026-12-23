import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { scaleLinear } from 'd3-scale';
import { NgvzAreaDirective, PlotComponent } from 'ngvz';
import { ridges, trail } from './trail';

@Component({
  selector: 'app-mountain-day',
  imports: [DatePipe, DecimalPipe, NgvzAreaDirective, PlotComponent],
  template: `
    @let hour = plot.pointer()?.x ?? clock();
    @let sun = sunAt(hour);

    <svg
      ngvzPlot
      #plot="ngvzPlot"
      [xScale]="hours"
      [yScale]="meters"
      [style.--sun]="sun"
      [class.asleep]="hour < 5.5 || hour > 20.5"
    >
      <g class="stars">
        @for (star of stars; track $index) {
          <circle
            [attr.cx]="star.x * plot.width()"
            [attr.cy]="star.y * plot.height()"
            [attr.r]="star.r"
            [style.animation-delay.s]="-9 * star.x"
          />
        }
      </g>
      <g class="sky" [style.translate]="plot.x(hour) + 'px ' + plot.height() * 0.7 + 'px'">
        <circle class="sun" r="26" [style.translate]="'0 ' + -0.55 * sun * plot.height() + 'px'" />
        <circle class="moon" r="14" [style.translate]="'0 ' + 0.55 * sun * plot.height() + 'px'" />
      </g>

      @for (ridge of ridges; track $index) {
        <path class="ridge" [ngvzArea]="ridge" />
      }
      @for (tree of trees; track tree) {
        <path
          class="tree"
          d="M0 -18 6 2H-6Z"
          [style.translate]="plot.x(tree) + 'px ' + plot.y(height(tree)) + 'px'"
        />
      }

      <text class="flag" [attr.x]="plot.x(13)" [attr.y]="plot.y(height(13))">🚩</text>
      <g [style.translate]="plot.x(20.6) + 'px ' + plot.y(height(20.6)) + 'px'">
        <circle class="fire" r="26" />
        <path class="tent" d="M-13 3 0 -16 13 3Z" />
      </g>
      <g class="hiker" [style.translate]="plot.x(hour) + 'px ' + plot.y(height(hour)) + 'px'">
        <path class="lamp" d="M0 -13 70 -34V14Z" />
        <circle cy="-15" r="3" />
        <path class="body" d="M0 -12V-6L-3 0M0 -6 3 0M0 -10 5 -7" />
        <text y="-28">{{ height(hour) | number: '1.0-0' }} m</text>
      </g>
      <text class="time" x="24" y="48" (animationiteration)="tick()">
        {{ hour * 3600000 | date: 'H:mm' : 'UTC' }}
      </text>
    </svg>
  `,
  styles: `
    :host {
      display: block;
      --ngvz-padding: 0;
    }

    /* Height of the sun, from -1 to 1. As a number, it can have a transition. */
    @property --sun {
      syntax: '<number>';
      inherits: true;
      initial-value: 0;
    }

    svg {
      --day: clamp(0, var(--sun) * 2 + 0.4, 1);
      --light: calc(var(--day) * 100%);
      /* The strongest when the sun is at the horizon. */
      --glow: calc(70% - 500% * var(--sun) * var(--sun));
      --pace: 1s;
      overflow: hidden;
      border-radius: 1rem;
      background:
        linear-gradient(transparent 10%, rgb(255 122 61 / var(--glow)) 80%),
        linear-gradient(
          color-mix(in oklab, #3d94dd var(--light), #060a20),
          color-mix(in oklab, #d3ecfb var(--light), #232a5c) 80%
        );
      color: #fff;
      touch-action: pan-y;
      transition: --sun var(--pace) linear;
    }

    /* Keeps up with the pointer. */
    svg:hover {
      --pace: 0.15s;
    }

    .sky,
    .sun,
    .moon,
    .hiker {
      transition: var(--pace) linear;
      transition-property: translate, opacity;
    }

    .stars {
      opacity: calc(1 - var(--day));
    }

    .stars circle {
      animation: twinkle 3s infinite alternate;
    }

    .sun {
      fill: #ffe9a8;
      filter: drop-shadow(0 0 20px #ffb35c);
    }

    .moon {
      fill: #e8ecff;
      filter: drop-shadow(0 0 12px #8ea2ff);
    }

    .ridge {
      fill: color-mix(in oklab, #8fb3cc var(--light), #1a2145);
    }

    .ridge:nth-of-type(2) {
      fill: color-mix(in oklab, #5d8a8c var(--light), #121735);
    }

    .ridge:nth-of-type(3) {
      fill: color-mix(in oklab, #3f6b4a var(--light), #0a0d22);
    }

    .tree {
      fill: color-mix(in oklab, #27503a var(--light), #060818);
    }

    .tent {
      fill: #e8590c;
    }

    .fire,
    .lamp {
      fill: #ffc861;
      opacity: calc(0.35 * (1 - var(--day)));
    }

    .fire {
      filter: blur(6px);
    }

    .flag {
      font-size: 1.25rem;
      text-anchor: middle;
    }

    .hiker {
      fill: #fff;
      text-anchor: middle;
    }

    .body {
      fill: none;
      stroke: #fff;
      stroke-width: 2.5;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    /* In the tent, until the next morning. */
    .asleep .hiker,
    .asleep .moon {
      opacity: 0;
    }

    .time {
      font-size: 2rem;
      font-weight: 200;
      animation: tick 1s infinite;
    }

    /* Only tells when an hour is over. */
    @keyframes tick {
      to {
        opacity: 1;
      }
    }

    @keyframes twinkle {
      to {
        fill-opacity: 0.2;
      }
    }

    @media (prefers-reduced-motion) {
      svg,
      svg * {
        animation: none;
        transition: none;
      }
    }
  `,
})
export class MountainDay {
  readonly ridges = ridges;
  readonly trees = [5.3, 5.6, 6.2, 6.5, 6.9, 7.6, 8.2, 8.5, 17.2, 17.8, 18.3, 18.7, 19.4, 19.7];
  readonly stars = Array.from({ length: 70 }, (_, i) => ({
    x: (i * 0.618) % 1,
    y: (i * i * 0.377) % 0.7,
    r: 0.6 + (i % 4) * 0.3,
  }));

  readonly hours = scaleLinear().domain([5, 21]);
  readonly meters = scaleLinear().domain([500, 4400]);

  /** Height of the trail at any time of the day. */
  readonly height = scaleLinear(
    trail.map(({ x }) => x),
    trail.map(({ height }) => height),
  );

  /** The hour while nobody points at another one. */
  readonly clock = signal(9);

  tick(): void {
    this.clock.update((hour) => (hour < 21 ? hour + 1 : 5));
  }

  /** Height of the sun, from -1 to 1. It rises at 6:00 and sets at 18:00. */
  sunAt(hour: number): number {
    return Math.sin(((hour - 6) / 12) * Math.PI);
  }
}
