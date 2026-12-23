import { Component, computed, input, numberAttribute } from '@angular/core';
import { hierarchy, pack } from 'd3-hierarchy';
import { ClipPathToDirective } from '../core/clip-path-to/clip-path-to.directive';
import { OrdinalColorScale } from '../core/color-scale/color-scale';
import { FillOrdinalDirective } from '../core/fill-ordinal/fill-ordinal.directive';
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

interface BubbleNode extends BubbleDatum {
  children?: readonly BubbleDatum[];
}

@Component({
  selector: 'ngvz-bubble',
  imports: [
    ClipPathToDirective,
    FillOrdinalDirective,
    SplitPascalCasePipe,
    TextColumnComponent,
    TransformDirective,
  ],
  providers: [OrdinalColorScale],
  templateUrl: './bubble.component.html',
  styleUrl: './bubble.component.scss',
})
export class BubbleComponent {
  readonly width = input.required<number, unknown>({ transform: numberAttribute });
  readonly height = input.required<number, unknown>({ transform: numberAttribute });
  readonly nodes = input.required<readonly BubbleDatum[] | null | undefined>();
  readonly bubblePadding = input(1.5);
  readonly colors = input<readonly string[]>();

  protected readonly leaves = computed(() => {
    const nodes = this.nodes();
    if (!nodes?.length) {
      return [];
    }
    const root = hierarchy<BubbleNode>({ id: '', value: 0, children: nodes }).sum((d) => d.value);
    return pack<BubbleNode>()
      .size([this.width(), this.height()])
      .padding(this.bubblePadding())(root)
      .leaves();
  });
}
