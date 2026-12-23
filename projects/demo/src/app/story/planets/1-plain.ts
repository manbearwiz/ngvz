import { Component } from '@angular/core';
import { ScatterComponent } from 'ngvz';
import { planets } from './planets';

@Component({
  selector: 'app-plain-step',
  imports: [ScatterComponent],
  template: `<ngvz-scatter [data]="planets" />`,
})
export class PlainStep {
  readonly planets = planets;
}
