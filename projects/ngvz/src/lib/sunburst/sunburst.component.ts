import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, input, linkedSignal, numberAttribute } from '@angular/core';
import { HierarchyRectangularNode, hierarchy, partition } from 'd3-hierarchy';
import { scaleLinear, scaleSqrt } from 'd3-scale';
import { arc } from 'd3-shape';
import { NgvzChart } from '../core/chart/chart';
import { MarkComponent } from '../core/chart/mark.component';
import { TooltipComponent } from '../core/chart/tooltip.component';
import { OrdinalColorScale } from '../core/color-scale/color-scale';
import { TransformDirective } from '../core/transform/transform.directive';
import { TreeNode, isBranchNode, isLeafNode } from '../core/types';

/** A mark of the sunburst chart. */
export interface SunburstArc {
  datum: TreeNode;
  /** The datum's place in the hierarchy. Set `focus` to it to zoom. */
  node: HierarchyRectangularNode<TreeNode>;
  value: number;
  color: string;
  /** Path data of the arc, which is flat while zoomed in elsewhere. */
  path: string;
  /** Position of the label. */
  centroid: readonly [x: number, y: number];
  /** Clockwise from 12 o'clock, in radians. */
  startAngle: number;
  endAngle: number;
  innerRadius: number;
  outerRadius: number;
}

@Component({
  selector: 'ngvz-sunburst',
  imports: [MarkComponent, NgTemplateOutlet, TooltipComponent, TransformDirective],
  providers: [OrdinalColorScale],
  templateUrl: './sunburst.component.html',
  styleUrl: './sunburst.component.scss',
})
export class SunburstComponent extends NgvzChart<SunburstArc> {
  readonly width = input.required<number, unknown>({ transform: numberAttribute });
  readonly height = input.required<number, unknown>({ transform: numberAttribute });
  readonly data = input.required<TreeNode | null | undefined>();
  readonly colors = input<readonly string[]>();

  private readonly colorScale = inject(OrdinalColorScale);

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

  /**
   * The node the chart is zoomed to. Set it to zoom, or to `null` to zoom out, like new data does.
   *
   * Like `marks`, it can only be read once the chart has its data. In a template, that is after the
   * element of the chart.
   */
  readonly focus = linkedSignal<
    HierarchyRectangularNode<TreeNode>[],
    HierarchyRectangularNode<TreeNode> | null
  >({ source: this.nodes, computation: () => null });

  readonly marks = computed(() => {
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
    const path =
      arc<Pick<SunburstArc, 'startAngle' | 'endAngle' | 'innerRadius' | 'outerRadius'>>();

    return this.nodes().map((node): SunburstArc => {
      const shape = {
        startAngle: x(node.x0),
        endAngle: x(node.x1),
        innerRadius: Math.max(0, y(node.y0)),
        outerRadius: Math.max(0, y(node.y1)),
      };
      const group = (node.children ? node : (node.parent ?? node)).data.name;
      return {
        datum: node.data,
        node,
        value: node.value ?? 0,
        color: this.colorScale.color(group, this.colors()),
        path: path(shape) ?? '',
        centroid: path.centroid(shape),
        ...shape,
      };
    });
  });

  override title({ datum, value }: SunburstArc): string {
    return `${datum.name} ${value}`;
  }
}
