import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { SunburstComponent, TreeNode } from 'ngvz';

@Component({
  selector: 'app-sunburst-example',
  imports: [SunburstComponent],
  template: `<ngvz-sunburst width="960" height="700" [data]="data.value()" />`,
})
export class SunburstExample {
  readonly data = httpResource<TreeNode>(() => 'data/flare-tree.json');
}
