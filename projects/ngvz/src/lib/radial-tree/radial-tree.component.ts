import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, input, numberAttribute } from '@angular/core';
import { HierarchyPointLink, HierarchyPointNode, stratify, tree } from 'd3-hierarchy';
import { linkRadial } from 'd3-shape';
import { NgvzChart } from '../core/chart/chart';
import { MarkComponent } from '../core/chart/mark.component';
import { TooltipComponent } from '../core/chart/tooltip.component';
import { OrdinalColorScale } from '../core/color-scale/color-scale';
import { TransformDirective } from '../core/transform/transform.directive';

export interface RadialTreeDatum {
  /** Dot-separated path of the node, e.g. `root.branch.leaf`. Every ancestor must be present. */
  id: string;
}

function parentId(id: string): string {
  return id.substring(0, id.lastIndexOf('.'));
}

/** A mark of the radial tree. */
export interface RadialTreeNode<T extends RadialTreeDatum = RadialTreeDatum> {
  datum: T;
  /** Last part of the id. */
  label: string;
  leaf: boolean;
  color: string;
  x: number;
  y: number;
}

@Component({
  selector: 'ngvz-radial-tree',
  imports: [MarkComponent, NgTemplateOutlet, TooltipComponent, TransformDirective],
  providers: [OrdinalColorScale],
  templateUrl: './radial-tree.component.html',
  styleUrl: './radial-tree.component.scss',
})
export class RadialTreeComponent<T extends RadialTreeDatum = RadialTreeDatum> extends NgvzChart<
  RadialTreeNode<T>
> {
  readonly width = input.required<number, unknown>({ transform: numberAttribute });
  readonly height = input.required<number, unknown>({ transform: numberAttribute });
  readonly data = input.required<readonly T[] | null | undefined>();
  /** Space around the tree for the labels of the outermost nodes. */
  readonly labelMargin = input(120);
  readonly colors = input<readonly string[]>();

  private readonly colorScale = inject(OrdinalColorScale);

  protected readonly chart = computed(() => {
    const data = this.data();
    if (!data?.length) {
      return null;
    }
    const radius = Math.max(Math.min(this.width(), this.height()) / 2 - this.labelMargin(), 0);
    const root = tree<T>()
      .size([2 * Math.PI, radius])
      .separation((a, b) => (a.parent === b.parent ? 1 : 2) / a.depth)(
      stratify<T>().parentId((d) => parentId(d.id))([...data]),
    );
    const link = linkRadial<HierarchyPointLink<T>, HierarchyPointNode<T>>()
      .angle((d) => d.x)
      .radius((d) => d.y);

    return {
      links: root.links().map((d) => ({ id: d.target.data.id, path: link(d) })),
      nodes: root.descendants().map((d) => {
        const { id } = d.data;
        const angle = d.x - Math.PI / 2;
        const rightHalf = d.x < Math.PI;
        const outward = rightHalf === !d.children;
        const mark: RadialTreeNode<T> = {
          datum: d.data,
          label: id.substring(id.lastIndexOf('.') + 1),
          leaf: !d.children,
          color: this.colorScale.color(parentId(id), this.colors()),
          x: d.y * Math.cos(angle),
          y: d.y * Math.sin(angle),
        };
        return {
          mark,
          textX: outward ? 6 : -6,
          textAnchor: outward ? 'start' : 'end',
          textRotate: ((rightHalf ? angle : angle + Math.PI) * 180) / Math.PI,
        };
      }),
    };
  });

  readonly marks = computed(() => this.chart()?.nodes.map(({ mark }) => mark) ?? []);
}
