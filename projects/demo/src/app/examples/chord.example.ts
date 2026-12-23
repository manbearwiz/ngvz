import { Component } from '@angular/core';
import { ChordComponent } from 'ngvz';

@Component({
  selector: 'app-chord-example',
  imports: [ChordComponent],
  template: `<ngvz-chord width="960" height="960" [data]="data" />`,
})
export class ChordExample {
  readonly data = [
    [11975, 5871, 8916, 2868],
    [1951, 10048, 2060, 6171],
    [8010, 16145, 8090, 8045],
    [1013, 990, 940, 6907],
  ];
}
