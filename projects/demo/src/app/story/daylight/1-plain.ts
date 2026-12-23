import { Component } from '@angular/core';
import { AreaComponent } from 'ngvz';
import { daylight } from './sun';

@Component({
  selector: 'app-daylight-plain',
  imports: [AreaComponent],
  template: `<ngvz-area [data]="daylight" />`,
})
export class DaylightPlain {
  readonly daylight = daylight;
}
