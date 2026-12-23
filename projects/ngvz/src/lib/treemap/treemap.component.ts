import { Component, computed, input, numberAttribute } from '@angular/core';
import { hierarchy, treemap, treemapResquarify } from 'd3-hierarchy';
import { ClipPathToDirective } from '../core/clip-path-to/clip-path-to.directive';
import { OrdinalColorScale } from '../core/color-scale/color-scale';
import { FillOrdinalDirective } from '../core/fill-ordinal/fill-ordinal.directive';
import { SplitPascalCasePipe } from '../core/split-pascal-case/split-pascal-case.pipe';
import { TransformDirective } from '../core/transform/transform.directive';
import { TreeNode, isBranchNode, isLeafNode } from '../core/types';

@Component({
  selector: 'ngvz-treemap',
  imports: [ClipPathToDirective, FillOrdinalDirective, SplitPascalCasePipe, TransformDirective],
  providers: [OrdinalColorScale],
  templateUrl: './treemap.component.html',
  styleUrl: './treemap.component.scss',
})
export class TreemapComponent {
  readonly width = input.required<number, unknown>({ transform: numberAttribute });
  readonly height = input.required<number, unknown>({ transform: numberAttribute });
  readonly nodes = input.required<TreeNode | null | undefined>();
  readonly innerPadding = input(1);
  readonly colors = input<readonly string[]>();

  protected readonly leaves = computed(() => {
    const nodes = this.nodes();
    if (!nodes) {
      return [];
    }
    const root = hierarchy(nodes, (d) => (isBranchNode(d) ? d.children : null))
      .sum((d) => (isLeafNode(d) ? d.size : 0))
      .sort((a, b) => b.height - a.height || (b.value ?? 0) - (a.value ?? 0));

    return treemap<TreeNode>()
      .tile(treemapResquarify)
      .size([this.width(), this.height()])
      .round(true)
      .paddingInner(this.innerPadding())(root)
      .leaves()
      .map((leaf) => {
        const path = leaf
          .ancestors()
          .map((d) => d.data.name)
          .reverse();
        return {
          id: path.join('.'),
          group: path.slice(0, -1).join('.'),
          name: leaf.data.name,
          value: leaf.value,
          x: leaf.x0,
          y: leaf.y0,
          width: leaf.x1 - leaf.x0,
          height: leaf.y1 - leaf.y0,
        };
      });
  });
}
