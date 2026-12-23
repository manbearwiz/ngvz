import { Component } from '@angular/core';
import { AreaComponent } from 'ngvz';
import { trail } from './trail';

@Component({
  selector: 'app-hike-css',
  imports: [AreaComponent],
  template: `<ngvz-area [data]="trail" />`,
  styles: `
    :host {
      display: block;
      padding: 1.5rem;
      border-radius: 1rem;
      background: linear-gradient(#262a58, #a0527c 60%, #f6a96b);
      color: #fff;
      --ngvz-background: #3a2a55;
      --ngvz-color-1: #1d1838;
    }
  `,
})
export class HikeCss {
  readonly trail = trail;
}
