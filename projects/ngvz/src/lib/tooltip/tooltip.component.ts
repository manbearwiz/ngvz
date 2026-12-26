import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
} from '@angular/core';
import { Pointer } from './pointer';

/** Distance to the pointer. */
const OFFSET = 12;

/**
 * Shows its content next to the pointer for as long as it exists:
 *
 * ```html
 * @if (hovered(); as player) {
 *   <ngvz-tooltip>{{ player.name }}</ngvz-tooltip>
 * }
 * ```
 */
@Component({
  selector: 'ngvz-tooltip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content />',
  styleUrl: './tooltip.component.scss',
  // In the top layer, where no ancestor can clip the tooltip.
  host: { role: 'tooltip', popover: 'manual' },
})
export class TooltipComponent {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly pointer = inject(Pointer);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender({
      write: () => {
        this.move();
        destroyRef.onDestroy(this.pointer.onMove(() => this.move()));
        // Browsers without popovers still show the element, just not in the top layer.
        this.element.showPopover?.();
      },
    });
  }

  private move(): void {
    const { x, y } = this.pointer;
    // Points to the center of the viewport, to stay inside of it.
    const toLeft = x > window.innerWidth / 2;
    const toTop = y > window.innerHeight / 2;
    this.element.style.left = `${x + (toLeft ? -OFFSET : OFFSET)}px`;
    this.element.style.top = `${y + (toTop ? -OFFSET : OFFSET)}px`;
    this.element.style.translate = `${toLeft ? '-100%' : '0'} ${toTop ? '-100%' : '0'}`;
  }
}
