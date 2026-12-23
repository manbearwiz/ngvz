import { Component } from '@angular/core';
import { symbolCircle } from 'd3-shape';
import { ScatterComponent } from 'ngvz';

@Component({
  selector: 'app-scatter-example',
  imports: [ScatterComponent],
  template: `<ngvz-scatter width="960" height="500" [data]="data" [symbolType]="symbol" />`,
})
export class ScatterExample {
  readonly symbol = symbolCircle;

  readonly data = Array.from({ length: 150 }, () => {
    const x = Math.random() * 10;
    return { x, y: x * 2 + Math.random() * 8 };
  });
}
