import { httpResource } from '@angular/common/http';
import { Component, computed, linkedSignal } from '@angular/core';
import { HierarchyRectangularNode, hierarchy, partition } from 'd3-hierarchy';
import { scaleLinear } from 'd3-scale';
import { ColorPipe, OrdinalColorScale, PlotComponent } from 'ngvz';

interface File {
  name: string;
  size?: number;
  children?: File[];
}

type Node = HierarchyRectangularNode<File>;

/** Files of a software package by size. */
@Component({
  selector: 'app-icicle-example',
  imports: [ColorPipe, PlotComponent],
  providers: [OrdinalColorScale],
  template: `
    <svg ngvzPlot #plot="ngvzPlot" [xScale]="x()" [yScale]="y()">
      @for (node of nodes(); track node) {
        @let height = plot.y(node.x1) - plot.y(node.x0);
        <g
          [style.translate]="plot.x(node.y0) + 'px ' + plot.y(node.x0) + 'px'"
          (click)="focus.set(node === focus() ? (node.parent ?? node) : node)"
        >
          <title>{{ node.data.name }} {{ node.value }}</title>
          <rect
            [style.width.px]="plot.x(node.y1) - plot.x(node.y0)"
            [style.height.px]="height"
            [style.fill]="folder(node) | ngvzColor"
          />
          @if (height > 14) {
            <text x="4" y="1.1em">{{ node.data.name }}</text>
          }
        </g>
      }
    </svg>
  `,
  styles: `
    svg {
      padding: 0;
      overflow: hidden;
    }

    g {
      cursor: pointer;
    }

    g,
    rect {
      transition: 0.5s;
      transition-property: translate, width, height;
    }

    rect {
      stroke: var(--ngvz-background, Canvas);
      stroke-width: 0.5;
    }

    text {
      fill: #0b0b0b;
    }
  `,
})
export class IcicleExample {
  private readonly data = httpResource<File>(() => 'data/flare-tree.json', {
    defaultValue: { name: '' },
  });

  // Positions are between 0 and 1. The breadth of the tree is x, and its depth is y.
  private readonly root = computed(() =>
    partition<File>()(
      hierarchy(this.data.value())
        .sum(({ size }) => size ?? 0)
        .sort((a, b) => (b.value ?? 0) - (a.value ?? 0)),
    ),
  );
  readonly nodes = computed(() => this.root().descendants());
  /** Fills the plot. */
  readonly focus = linkedSignal(() => this.root());

  readonly x = computed(() => scaleLinear().domain([this.focus().y0, 1]));
  readonly y = computed(() => scaleLinear().domain([this.focus().x1, this.focus().x0]));

  /** Name of the outermost folder that a file is in. */
  folder(node: Node): string {
    return (node.ancestors().at(-2) ?? node).data.name;
  }
}
