import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, input, numberAttribute } from '@angular/core';
import { hierarchy, treemap, treemapResquarify } from 'd3-hierarchy';
import { NgvzChart } from '../core/chart/chart';
import { MarkComponent } from '../core/chart/mark.component';
import { TooltipComponent } from '../core/chart/tooltip.component';
import { ClipPathToDirective } from '../core/clip-path-to/clip-path-to.directive';
import { OrdinalColorScale } from '../core/color-scale/color-scale';
import { SplitPascalCasePipe } from '../core/split-pascal-case/split-pascal-case.pipe';
import { TransformDirective } from '../core/transform/transform.directive';
import { TreeNode, isBranchNode, isLeafNode } from '../core/types';

/** A mark of the treemap. */
export interface TreemapLeaf {
  datum: TreeNode;
  /** Dot-separated names of the leaf and its ancestors. */
  id: string;
  /** The same, without the leaf. */
  group: string;
  value: number;
  color: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

@Component({
  selector: 'ngvz-treemap',
  imports: [
    ClipPathToDirective,
    MarkComponent,
    NgTemplateOutlet,
    TooltipComponent,
    SplitPascalCasePipe,
    TransformDirective,
  ],
  providers: [OrdinalColorScale],
  templateUrl: './treemap.component.html',
  styleUrl: './treemap.component.scss',
})
export class TreemapComponent extends NgvzChart<TreemapLeaf> {
  readonly width = input.required<number, unknown>({ transform: numberAttribute });
  readonly height = input.required<number, unknown>({ transform: numberAttribute });
  readonly nodes = input.required<TreeNode | null | undefined>();
  readonly innerPadding = input(1);
  readonly colors = input<readonly string[]>();

  private readonly colorScale = inject(OrdinalColorScale);

  readonly marks = computed(() => {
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
      .map((leaf): TreemapLeaf => {
        const path = leaf
          .ancestors()
          .map((d) => d.data.name)
          .reverse();
        const group = path.slice(0, -1).join('.');
        return {
          datum: leaf.data,
          id: path.join('.'),
          group,
          value: leaf.value ?? 0,
          color: this.colorScale.color(group, this.colors()),
          x: leaf.x0,
          y: leaf.y0,
          width: leaf.x1 - leaf.x0,
          height: leaf.y1 - leaf.y0,
        };
      });
  });

  override title({ id, value }: TreemapLeaf): string {
    return `${id} ${value}`;
  }
}
