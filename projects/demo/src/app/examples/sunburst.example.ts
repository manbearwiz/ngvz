import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { SunburstComponent, TreeNode } from 'ngvz';

@Component({
  selector: 'app-sunburst-example',
  imports: [SunburstComponent],
  template: `<ngvz-sunburst [data]="data.value()" />`,
})
export class SunburstExample {
  readonly data = httpResource<TreeNode>(() => 'data/flare-tree.json');
}
