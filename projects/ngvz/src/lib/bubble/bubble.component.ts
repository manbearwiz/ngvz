import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, input, numberAttribute } from '@angular/core';
import { hierarchy, pack } from 'd3-hierarchy';
import { NgvzChart } from '../core/chart/chart';
import { MarkComponent } from '../core/chart/mark.component';
import { TooltipComponent } from '../core/chart/tooltip.component';
import { ClipPathToDirective } from '../core/clip-path-to/clip-path-to.directive';
import { OrdinalColorScale } from '../core/color-scale/color-scale';
import { SplitPascalCasePipe } from '../core/split-pascal-case/split-pascal-case.pipe';
import { TextColumnComponent } from '../core/text-column/text-column.component';
import { TransformDirective } from '../core/transform/transform.directive';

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

@Component({
  selector: 'ngvz-bubble',
  imports: [
    ClipPathToDirective,
    MarkComponent,
    NgTemplateOutlet,
    TooltipComponent,
    SplitPascalCasePipe,
    TextColumnComponent,
    TransformDirective,
  ],
  providers: [OrdinalColorScale],
  templateUrl: './bubble.component.html',
  styleUrl: './bubble.component.scss',
})
export class BubbleComponent<T extends BubbleDatum = BubbleDatum> extends NgvzChart<BubbleMark<T>> {
  readonly width = input.required<number, unknown>({ transform: numberAttribute });
  readonly height = input.required<number, unknown>({ transform: numberAttribute });
  readonly nodes = input.required<readonly T[] | null | undefined>();
  readonly bubblePadding = input(1.5);
  readonly colors = input<readonly string[]>();

  private readonly colorScale = inject(OrdinalColorScale);

  readonly marks = computed(() => {
    const nodes = this.nodes();
    if (!nodes?.length) {
      return [];
    }
    // The root has no datum of its own.
    const root = hierarchy<{ datum?: T; children?: { datum: T }[] }>({
      children: nodes.map((datum) => ({ datum })),
    }).sum(({ datum }) => datum?.value ?? 0);
    return pack<(typeof root)['data']>()
      .size([this.width(), this.height()])
      .padding(this.bubblePadding())(root)
      .leaves()
      .flatMap(({ data: { datum }, x, y, r }): BubbleMark<T>[] =>
        datum
          ? [
              {
                datum,
                color: this.colorScale.color(datum.group ?? datum.id, this.colors()),
                x,
                y,
                r,
              },
            ]
          : [],
      );
  });

  override title({ datum }: BubbleMark<T>): string {
    return `${datum.id} ${datum.value}`;
  }
}
