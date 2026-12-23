import { Component, computed, input, numberAttribute } from '@angular/core';
import { HierarchyPointLink, HierarchyPointNode, stratify, tree } from 'd3-hierarchy';
import { linkRadial } from 'd3-shape';
import { OrdinalColorScale } from '../core/color-scale/color-scale';
import { FillOrdinalDirective } from '../core/fill-ordinal/fill-ordinal.directive';
import { TransformDirective } from '../core/transform/transform.directive';

export interface RadialTreeDatum {
  /** Dot-separated path of the node, e.g. `root.branch.leaf`. Every ancestor must be present. */
  id: string;
}

function parentId(id: string): string {
  return id.substring(0, id.lastIndexOf('.'));
}

@Component({
  selector: 'ngvz-radial-tree',
  imports: [FillOrdinalDirective, TransformDirective],
  providers: [OrdinalColorScale],
  templateUrl: './radial-tree.component.html',
  styleUrl: './radial-tree.component.scss',
})
export class RadialTreeComponent {
  readonly width = input.required<number, unknown>({ transform: numberAttribute });
  readonly height = input.required<number, unknown>({ transform: numberAttribute });
  readonly data = input.required<readonly RadialTreeDatum[] | null | undefined>();
  /** Space around the tree for the labels of the outermost nodes. */
  readonly labelMargin = input(120);
  readonly colors = input<readonly string[]>();

  protected readonly chart = computed(() => {
    const data = this.data();
    if (!data?.length) {
      return null;
    }
    const radius = Math.max(Math.min(this.width(), this.height()) / 2 - this.labelMargin(), 0);
    const root = tree<RadialTreeDatum>()
      .size([2 * Math.PI, radius])
      .separation((a, b) => (a.parent === b.parent ? 1 : 2) / a.depth)(
      stratify<RadialTreeDatum>().parentId((d) => parentId(d.id))([...data]),
    );
    const link = linkRadial<
      HierarchyPointLink<RadialTreeDatum>,
      HierarchyPointNode<RadialTreeDatum>
    >()
      .angle((d) => d.x)
      .radius((d) => d.y);

    return {
      links: root.links().map((d) => ({ id: d.target.data.id, path: link(d) })),
      nodes: root.descendants().map((d) => {
        const { id } = d.data;
        const angle = d.x - Math.PI / 2;
        const rightHalf = d.x < Math.PI;
        const outward = rightHalf === !d.children;
        return {
          id,
          group: parentId(id),
          label: id.substring(id.lastIndexOf('.') + 1),
          position: [d.y * Math.cos(angle), d.y * Math.sin(angle)] as const,
          textX: outward ? 6 : -6,
          textAnchor: outward ? 'start' : 'end',
          textRotate: ((rightHalf ? angle : angle + Math.PI) * 180) / Math.PI,
        };
      }),
    };
  });
}
