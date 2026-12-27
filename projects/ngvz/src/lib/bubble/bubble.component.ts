import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { hierarchy, pack } from 'd3-hierarchy';
import { NgvzChart } from '../core/chart/chart';
import { ChartMarkDirective } from '../core/chart/mark.directive';
import { MarkTooltipComponent } from '../core/chart/mark-tooltip.component';
import { PlotComponent } from '../plot/plot.component';
import { OrdinalColorScale } from '../core/color/color';
import { SplitPascalCasePipe } from '../core/split-pascal-case/split-pascal-case.pipe';
import { uniqueId } from '../core/unique-id';

export interface BubbleDatum {
  id: string;
  value: number;
  /** Text inside the bubble, split on PascalCase boundaries. Defaults to `id`. */
  label?: string;
  /** Bubbles of the same group share a color. Defaults to `id`. */
  group?: string;
}

/** A mark of the bubble chart. */
export interface BubbleMark<T extends BubbleDatum = BubbleDatum> {
  datum: T;
  color: string;
  x: number;
  y: number;
  /** Radius of the circle. */
  r: number;
}

/** Size to pack the bubbles in. Another one could give them other places, because of the padding. */
const PACKED = 400;

@Component({
  selector: 'ngvz-bubble',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ChartMarkDirective,
    MarkTooltipComponent,
    NgTemplateOutlet,
    PlotComponent,
    SplitPascalCasePipe,
  ],
  providers: [OrdinalColorScale, { provide: NgvzChart, useExisting: BubbleComponent }],
  templateUrl: './bubble.component.html',
  styleUrls: ['../core/chart/chart.scss', './bubble.component.scss'],
})
export class BubbleComponent<T extends BubbleDatum = BubbleDatum> extends NgvzChart<BubbleMark<T>> {
  readonly nodes = input.required<readonly T[] | null | undefined>();
  /** Space between bubbles, in pixels for a chart of 400 by 400. It scales along with the bubbles. */
  readonly bubblePadding = input(1.5);

  protected readonly clipId = uniqueId('clip');

  private readonly colorScale = inject(OrdinalColorScale);

  private readonly packed = computed(() => {
    const nodes = this.nodes();
    if (!nodes?.length) {
      return [];
    }
    // The root has no datum of its own.
    const root = hierarchy<{ datum?: T; children?: { datum: T }[] }>({
      children: nodes.map((datum) => ({ datum })),
    }).sum(({ datum }) => datum?.value ?? 0);
    return pack<(typeof root)['data']>()
      .size([PACKED, PACKED])
      .padding(this.bubblePadding())(root)
      .leaves()
      .flatMap(({ data: { datum }, x, y, r }) => (datum ? [{ datum, x, y, r }] : []));
  });

  readonly marks = computed(() => {
    const scale = Math.min(this.width(), this.height()) / PACKED;
    return this.packed().map(({ datum, x, y, r }): BubbleMark<T> => ({
      datum,
      color: this.colorScale.color(datum.group ?? datum.id),
      x: this.width() / 2 + (x - PACKED / 2) * scale,
      y: this.height() / 2 + (y - PACKED / 2) * scale,
      r: r * scale,
    }));
  });

  override title({ datum }: BubbleMark<T>): string {
    return `${datum.id} ${datum.value}`;
  }
}
