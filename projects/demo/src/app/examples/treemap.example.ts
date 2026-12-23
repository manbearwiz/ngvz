import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { TreemapComponent, TreeNode } from 'ngvz';

@Component({
  selector: 'app-treemap-example',
  imports: [TreemapComponent],
  template: `<ngvz-treemap width="960" height="570" [nodes]="data.value()" />`,
})
export class TreemapExample {
  readonly data = httpResource<TreeNode>(() => 'data/flare-tree.json');
}
