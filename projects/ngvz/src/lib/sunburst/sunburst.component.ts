import { Component, computed, input, linkedSignal, numberAttribute } from '@angular/core';
import { HierarchyRectangularNode, hierarchy, partition } from 'd3-hierarchy';
import { scaleLinear, scaleSqrt } from 'd3-scale';
import { arc } from 'd3-shape';
import { OrdinalColorScale } from '../core/color-scale/color-scale';
import { FillOrdinalDirective } from '../core/fill-ordinal/fill-ordinal.directive';
import { TransformDirective } from '../core/transform/transform.directive';
import { TreeNode, isBranchNode, isLeafNode } from '../core/types';

@Component({
  selector: 'ngvz-sunburst',
  imports: [FillOrdinalDirective, TransformDirective],
  providers: [OrdinalColorScale],
  templateUrl: './sunburst.component.html',
  styleUrl: './sunburst.component.scss',
})
export class SunburstComponent {
  readonly width = input.required<number, unknown>({ transform: numberAttribute });
  readonly height = input.required<number, unknown>({ transform: numberAttribute });
  readonly data = input.required<TreeNode | null | undefined>();
  readonly colors = input<readonly string[]>();

  private readonly nodes = computed(() => {
    const data = this.data();
    if (!data) {
      return [];
    }
    const root = hierarchy(data, (d) => (isBranchNode(d) ? d.children : null))
      .sum((d) => (isLeafNode(d) ? d.size : 0))
      .sort((a, b) => (b.value ?? 0) - (a.value ?? 0));
    return partition<TreeNode>()(root).descendants();
  });

  /** The node the chart is zoomed to. New data zooms back out. */
  protected readonly focus = linkedSignal<
    HierarchyRectangularNode<TreeNode>[],
    HierarchyRectangularNode<TreeNode> | null
  >({ source: this.nodes, computation: () => null });

  protected readonly arcs = computed(() => {
    const radius = Math.min(this.width(), this.height()) / 2 - 10;
    const { x0, x1, y0 } = this.focus() ?? { x0: 0, x1: 1, y0: 0 };
    const x = scaleLinear()
      .domain([x0, x1])
      .range([0, 2 * Math.PI])
      .clamp(true);
    const y = scaleSqrt()
      .domain([y0, 1])
      // Leave a small disc of the parent to click when zoomed in.
      .range([y0 ? 20 : 0, radius]);
    const path = arc<HierarchyRectangularNode<TreeNode>>()
      .startAngle((d) => x(d.x0))
      .endAngle((d) => x(d.x1))
      .innerRadius((d) => Math.max(0, y(d.y0)))
      .outerRadius((d) => Math.max(0, y(d.y1)));

    return this.nodes().map((node) => ({
      node,
      path: path(node),
      group: (node.children ? node : (node.parent ?? node)).data.name,
    }));
  });
}
