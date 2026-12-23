import { Component, signal } from '@angular/core';
import {
  NgvzLabelDirective,
  NgvzMarkDirective,
  NgvzTooltipDirective,
  NgvzXTickDirective,
  NgvzYTickDirective,
  RadarComponent,
} from 'ngvz';
import { skills } from './data';

@Component({
  selector: 'app-radar-slots',
  imports: [
    NgvzLabelDirective,
    NgvzMarkDirective,
    NgvzTooltipDirective,
    NgvzXTickDirective,
    NgvzYTickDirective,
    RadarComponent,
  ],
  template: `
    <ngvz-radar #chart [data]="skills" [max]="100" (markHover)="hovered.set($event?.series)">
      <svg:path
        *ngvzMark="let shape of chart"
        fill-opacity="0.3"
        stroke-width="3"
        stroke-linejoin="round"
        [attr.d]="shape.path"
        [style.fill]="shape.color"
        [style.stroke]="shape.color"
        [style.opacity]="!hovered() || hovered() === shape.series ? 1 : 0.2"
      />
      <ng-container *ngvzLabel="let shape of chart">
        @if (hovered() === shape.series) {
          <svg:tspan font-weight="bold">{{ shape.series }}</svg:tspan>
        }
      </ng-container>
      <div *ngvzTooltip="let shape of chart">
        <strong>{{ shape.series }}</strong>
        @for (point of shape.points; track point.datum.name) {
          <div>{{ point.datum.name }}: {{ point.value }}</div>
        }
      </div>
      <ng-container *ngvzXTick="let skill of chart">{{ icons[skill] }} {{ skill }}</ng-container>
      <ng-container *ngvzYTick="let value of chart">
        @if (value === 50 || value === 100) {
          {{ value }}
        }
      </ng-container>
    </ngvz-radar>
  `,
})
export class RadarSlots {
  readonly skills = skills;
  readonly icons: Record<string, string> = {
    Pace: '⚡',
    Passing: '🎯',
    Shooting: '⚽',
    Defense: '🛡️',
    Stamina: '🔋',
  };
  readonly hovered = signal<string | undefined>(undefined);
}
