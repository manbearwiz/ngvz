import { Component } from '@angular/core';
import { AreaComponent } from 'ngvz';
import { trail } from './trail';

@Component({
  selector: 'app-hike-plain',
  imports: [AreaComponent],
  template: `<ngvz-area [data]="trail" />`,
})
export class HikePlain {
  readonly trail = trail;
}
