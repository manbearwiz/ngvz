import { Component } from '@angular/core';
import { BubbleComponent, NgvzLabelDirective, NgvzMarkDirective, NgvzTooltipDirective } from 'ngvz';
import { languages } from './data';

@Component({
  selector: 'app-bubble-slots',
  imports: [BubbleComponent, NgvzLabelDirective, NgvzMarkDirective, NgvzTooltipDirective],
  template: `
    <ngvz-bubble #bubble width="400" height="400" [nodes]="languages">
      <svg:g *ngvzMark="let mark of bubble">
        <circle [attr.r]="mark.r" fill="none" stroke-width="2" [style.stroke]="mark.color" />
        <circle [attr.r]="mark.r - 4" [style.fill]="mark.color" />
      </svg:g>
      <ng-container *ngvzLabel="let mark of bubble">
        <svg:tspan font-weight="bold">{{ mark.datum.id }}</svg:tspan>
        <svg:tspan x="0" dy="1.2em">{{ mark.datum.value }}%</svg:tspan>
      </ng-container>
      <div *ngvzTooltip="let mark of bubble">
        <strong>{{ mark.datum.id }}</strong> has been around since {{ mark.datum.since }}
      </div>
    </ngvz-bubble>
  `,
})
export class BubbleSlots {
  readonly languages = languages;
}
