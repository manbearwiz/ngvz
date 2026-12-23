import { Component } from '@angular/core';
import { LineComponent } from 'ngvz';
import { air } from './air';

@Component({
  selector: 'app-air-plain',
  imports: [LineComponent],
  template: `<ngvz-line [data]="air" />`,
})
export class AirPlain {
  readonly air = air;
}
