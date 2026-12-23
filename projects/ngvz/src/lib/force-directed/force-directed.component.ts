import { isPlatformBrowser } from '@angular/common';
import {
  Component,
  PLATFORM_ID,
  booleanAttribute,
  effect,
  inject,
  input,
  numberAttribute,
  signal,
} from '@angular/core';
import {
  SimulationNodeDatum,
  forceCenter,
  forceLink,
  forceManyBody,
  forceSimulation,
} from 'd3-force';
import { OrdinalColorScale } from '../core/color-scale/color-scale';
import { FillOrdinalDirective } from '../core/fill-ordinal/fill-ordinal.directive';

export interface GraphNode {
  id: string;
  /** Nodes of the same group share a color. */
  group: string | number;
}

export interface GraphLink {
  /** `id` of the source node. */
  source: string;
  /** `id` of the target node. */
  target: string;
}

type PositionedNode = GraphNode & SimulationNodeDatum;

interface PositionedLink {
  source: PositionedNode;
  target: PositionedNode;
}

@Component({
  selector: 'ngvz-force-directed',
  imports: [FillOrdinalDirective],
  providers: [OrdinalColorScale],
  templateUrl: './force-directed.component.html',
  styleUrl: './force-directed.component.scss',
})
export class ForceDirectedComponent {
  readonly width = input.required<number, unknown>({ transform: numberAttribute });
  readonly height = input.required<number, unknown>({ transform: numberAttribute });
  readonly nodes = input.required<readonly GraphNode[] | null | undefined>();
  readonly links = input.required<readonly GraphLink[] | null | undefined>();
  readonly colors = input<readonly string[]>();
  /** Set to `false` to render the settled layout straight away. */
  readonly animate = input(true, { transform: booleanAttribute });

  protected readonly graph = signal<{ nodes: PositionedNode[]; links: PositionedLink[] }>({
    nodes: [],
    links: [],
  });

  constructor() {
    const isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    effect((onCleanup) => {
      // The simulation writes positions onto its data, so give it copies of the inputs.
      const nodes: PositionedNode[] = (this.nodes() ?? []).map((node) => ({ ...node }));
      const linkData = nodes.length ? (this.links() ?? []).map((link) => ({ ...link })) : [];

      const simulation = forceSimulation(nodes)
        .force(
          'link',
          forceLink<PositionedNode, (typeof linkData)[number]>(linkData).id((node) => node.id),
        )
        .force('charge', forceManyBody())
        .force('center', forceCenter(this.width() / 2, this.height() / 2));

      // forceLink has replaced the ids in source and target with the nodes themselves.
      const links = linkData as unknown as PositionedLink[];
      const render = () => this.graph.set({ nodes, links });

      if (isBrowser && this.animate()) {
        simulation.on('tick', render);
        onCleanup(() => simulation.stop());
      } else {
        const { log, ceil } = Math;
        simulation.stop();
        simulation.tick(ceil(log(simulation.alphaMin()) / log(1 - simulation.alphaDecay())));
      }
      render();
    });
  }
}
