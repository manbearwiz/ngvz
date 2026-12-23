import { Component, signal } from '@angular/core';
import {
  ChordComponent,
  NgvzLabelDirective,
  NgvzMarkDirective,
  NgvzTooltipDirective,
  type ChordMark,
} from 'ngvz';
import { cities, moves } from './data';

@Component({
  selector: 'app-chord-slots',
  imports: [ChordComponent, NgvzLabelDirective, NgvzMarkDirective, NgvzTooltipDirective],
  template: `
    <ngvz-chord
      #chord
      width="400"
      height="400"
      [data]="moves"
      [tickStep]="10"
      (markHover)="hovered.set($event)"
    >
      <svg:path
        *ngvzMark="let mark of chord"
        [attr.d]="mark.path"
        [style.fill]="mark.color"
        [style.opacity]="isRelated(mark) ? 1 : 0.15"
      />
      <ng-container *ngvzLabel="let mark of chord">
        @if (mark.type === 'arc') {
          <svg:tspan fill="white" stroke="black" stroke-width="3" paint-order="stroke">
            {{ cities[mark.index] }}
          </svg:tspan>
        }
      </ng-container>
      <div *ngvzTooltip="let mark of chord">
        @if (mark.type === 'arc') {
          {{ mark.value }} people left {{ cities[mark.index] }}
        } @else {
          {{ mark.value }} people moved from {{ cities[mark.source] }} to {{ cities[mark.target] }}
        }
      </div>
    </ngvz-chord>
  `,
})
export class ChordSlots {
  readonly moves = moves;
  readonly cities = cities;
  readonly hovered = signal<ChordMark | null>(null);

  /** Hovering a city highlights where its people went. */
  isRelated(mark: ChordMark): boolean {
    const hovered = this.hovered();
    if (hovered?.type !== 'arc') {
      return true;
    }
    return mark.type === 'arc'
      ? mark.index === hovered.index
      : [mark.source, mark.target].includes(hovered.index);
  }
}
