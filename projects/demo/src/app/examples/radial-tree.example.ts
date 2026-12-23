import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { RadialTreeComponent, RadialTreeDatum } from 'ngvz';

@Component({
  selector: 'app-radial-tree-example',
  imports: [RadialTreeComponent],
  template: `<ngvz-radial-tree width="960" height="960" [data]="data.value()" />`,
})
export class RadialTreeExample {
  readonly data = httpResource<RadialTreeDatum[]>(() => 'data/flare-flat.json');
}
