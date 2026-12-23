import { Component } from '@angular/core';
import { AreaComponent } from 'ngvz';
import { daylight } from './sun';

@Component({
  selector: 'app-daylight-css',
  imports: [AreaComponent],
  template: `<ngvz-area [data]="daylight" />`,
  styles: `
    :host {
      display: block;
      color: light-dark(#666, #aaa);
      --ngvz-color-1: #e0b03c;
    }
  `,
})
export class DaylightCss {
  readonly daylight = daylight;
}
