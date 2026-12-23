import { NgTemplateOutlet, isPlatformBrowser } from '@angular/common';
import {
  Component,
  PLATFORM_ID,
  booleanAttribute,
  computed,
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
import { NgvzChart } from '../core/chart/chart';
import { MarkComponent } from '../core/chart/mark.component';
import { TooltipComponent } from '../core/chart/tooltip.component';
import { OrdinalColorScale } from '../core/color-scale/color-scale';
import { TransformDirective } from '../core/transform/transform.directive';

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

/** A mark of the graph. */
export interface ForceNode<T extends GraphNode = GraphNode> {
  datum: T;
  color: string;
  x: number;
  y: number;
}

interface PositionedNode<T> extends SimulationNodeDatum {
  datum: T;
}

interface PositionedLink<T> {
  source: PositionedNode<T>;
  target: PositionedNode<T>;
}

@Component({
  selector: 'ngvz-force-directed',
  imports: [MarkComponent, NgTemplateOutlet, TooltipComponent, TransformDirective],
  providers: [OrdinalColorScale],
  templateUrl: './force-directed.component.html',
  styleUrl: './force-directed.component.scss',
})
export class ForceDirectedComponent<T extends GraphNode = GraphNode> extends NgvzChart<
  ForceNode<T>
> {
  readonly width = input.required<number, unknown>({ transform: numberAttribute });
  readonly height = input.required<number, unknown>({ transform: numberAttribute });
  readonly nodes = input.required<readonly T[] | null | undefined>();
  readonly links = input.required<readonly GraphLink[] | null | undefined>();
  readonly colors = input<readonly string[]>();
  /** Set to `false` to render the settled layout straight away. */
  readonly animate = input(true, { transform: booleanAttribute });

  protected readonly graph = signal<{ nodes: PositionedNode<T>[]; links: PositionedLink<T>[] }>({
    nodes: [],
    links: [],
  });

  private readonly colorScale = inject(OrdinalColorScale);

  readonly marks = computed(() =>
    this.graph().nodes.map(({ datum, x = 0, y = 0 }): ForceNode<T> => ({
      datum,
      color: this.colorScale.color(datum.group, this.colors()),
      x,
      y,
    })),
  );

  constructor() {
    super();
    const isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    effect((onCleanup) => {
      // The simulation writes positions onto its data, so give it copies of the inputs.
      const nodes = (this.nodes() ?? []).map((datum): PositionedNode<T> => ({ datum }));
      const linkData = nodes.length ? (this.links() ?? []).map((link) => ({ ...link })) : [];

      const simulation = forceSimulation(nodes)
        .force(
          'link',
          forceLink<PositionedNode<T>, (typeof linkData)[number]>(linkData).id(
            ({ datum }) => datum.id,
          ),
        )
        .force('charge', forceManyBody())
        .force('center', forceCenter(this.width() / 2, this.height() / 2));

      // forceLink has replaced the ids in source and target with the nodes themselves.
      const links = linkData as unknown as PositionedLink<T>[];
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

  override title({ datum }: ForceNode<T>): string {
    return datum.id;
  }
}
