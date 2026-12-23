import { DecimalPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { NgvzLabelDirective, NgvzMarkDirective, NgvzTooltipDirective, PieComponent } from 'ngvz';
import { fruits } from './data';

@Component({
  selector: 'app-pie-slots',
  imports: [DecimalPipe, NgvzLabelDirective, NgvzMarkDirective, NgvzTooltipDirective, PieComponent],
  template: `
    <ngvz-pie
      #pie
      width="400"
      height="400"
      [data]="fruits"
      (markHover)="hovered.set($event?.datum?.id)"
    >
      <svg:path
        *ngvzMark="let slice of pie"
        [attr.d]="slice.path"
        [style.fill]="slice.color"
        [style.opacity]="!hovered() || hovered() === slice.datum.id ? 1 : 0.4"
      />
      <ng-container *ngvzLabel="let slice of pie">
        <svg:tspan font-size="24">{{ slice.datum.icon }}</svg:tspan>
        <svg:tspan x="0" dy="1.6em">{{ slice.share * 100 | number: '1.0-0' }}%</svg:tspan>
      </ng-container>
      <div *ngvzTooltip="let slice of pie">
        <strong>{{ slice.datum.id }}</strong> from {{ slice.datum.origin }}
      </div>
    </ngvz-pie>
  `,
})
export class PieSlots {
  readonly fruits = fruits;
  readonly hovered = signal<string | undefined>(undefined);
}
