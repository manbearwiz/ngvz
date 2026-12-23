import { Component, computed, signal } from '@angular/core';
import { BarComponent, NgvzLabelDirective, NgvzMarkDirective, NgvzTooltipDirective } from 'ngvz';
import { languages } from './data';

@Component({
  selector: 'app-bar-slots',
  imports: [BarComponent, NgvzLabelDirective, NgvzMarkDirective, NgvzTooltipDirective],
  template: `
    <button type="button" (click)="ascending.set(!ascending())">
      {{ ascending() ? 'Lowest' : 'Highest' }} first
    </button>
    <ngvz-bar #chart [data]="sorted()" horizontal>
      <svg:rect
        *ngvzMark="let bar of chart"
        class="bar"
        rx="4"
        [class.web]="bar.datum.group === 'web'"
        [attr.width]="bar.width"
        [attr.height]="bar.height"
      />
      <ng-container *ngvzLabel="let bar of chart">{{ bar.value }}%</ng-container>
      <div *ngvzTooltip="let bar of chart">
        <strong>{{ bar.datum.id }}</strong> since {{ bar.datum.since }}
      </div>
    </ngvz-bar>
  `,
  styles: `
    .bar {
      fill: light-dark(#a8c8ef, #2159a5);
    }

    .web {
      fill: light-dark(#3178cb, #6aa4ea);
    }
  `,
})
export class BarSlots {
  readonly ascending = signal(false);
  readonly sorted = computed(() =>
    [...languages].sort((a, b) => (this.ascending() ? a.value - b.value : b.value - a.value)),
  );
}
