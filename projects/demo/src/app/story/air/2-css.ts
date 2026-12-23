import { Component } from '@angular/core';
import { LineComponent } from 'ngvz';
import { air } from './air';

@Component({
  selector: 'app-air-css',
  imports: [LineComponent],
  template: `<ngvz-line [data]="air" />`,
  styles: `
    :host {
      display: block;
      color: light-dark(#666, #aaa);
      --ngvz-color-1: light-dark(#b3202c, #ff7a70);
    }
  `,
})
export class AirCss {
  readonly air = air;
}
