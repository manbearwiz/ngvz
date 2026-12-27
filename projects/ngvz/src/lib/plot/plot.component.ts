import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  NgZone,
  PLATFORM_ID,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import {
  PlotScale,
  ScaleValue,
  TickValue,
  fitX,
  fitY,
  isDiscrete,
  position,
  valueAt,
} from '../core/scale';
import { Pointer } from '../tooltip/pointer';

/** The part of a mouse or pointer event that says where it happened. */
type Point = Pick<MouseEvent, 'clientX' | 'clientY'>;

/** Until the plot is measured, and on the server. The `viewBox` scales it to the actual size. */
const FALLBACK = { width: 640, height: 400 };

/** Values on the scales of a plot. One is `undefined` without a scale or categories for it. */
export interface PlotValues<X extends PlotScale = PlotScale, Y extends PlotScale = PlotScale> {
  x: TickValue<X> | undefined;
  y: TickValue<Y> | undefined;
}

/**
 * Turns an `<svg>` into a plot, whose size, spacing and fonts come from CSS:
 *
 * ```html
 * <svg ngvzPlot #plot="ngvzPlot" [xScale]="age" [yScale]="score">
 *   <g ngvzAxis="bottom"></g>
 *   @for (p of players(); track p.id) {
 *     <circle r="4" [attr.cx]="plot.x(p.age)" [attr.cy]="plot.y(p.score)" />
 *   }
 * </svg>
 * ```
 *
 * The plotting area is the content box of the element, so `padding` is the space for the axes.
 * One unit is one CSS pixel, and the origin is the top left corner of the plotting area.
 */
@Component({
  // An attribute, so that the content is SVG.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'svg[ngvzPlot]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  exportAs: 'ngvzPlot',
  template: '<ng-content />',
  styleUrl: './plot.component.scss',
  host: { '[attr.viewBox]': 'viewBox()' },
})
export class PlotComponent<X extends PlotScale = PlotScale, Y extends PlotScale = PlotScale> {
  /** Any scale of d3-scale with its domain. The plot sets the range of a copy. */
  readonly xScale = input<X | null>();
  readonly yScale = input<Y | null>();

  private readonly size = signal(FALLBACK, {
    equal: (a, b) => a.width === b.width && a.height === b.height,
  });

  /**
   * Whether the size is known, which it isn't until the plot is in the page. Drawing many marks only
   * after that saves drawing them twice: `@if (plot.ready()) { ... }`.
   */
  readonly ready = signal(!isPlatformBrowser(inject(PLATFORM_ID)));

  /** Width of the plotting area. */
  readonly width = computed(() => this.size().width);
  /** Height of the plotting area. */
  readonly height = computed(() => this.size().height);

  /** The scale with the width of the plot as its range. */
  readonly fittedX = computed(() => {
    const scale = this.xScale();
    return scale ? fitX(scale, this.width()) : null;
  });
  /** The scale with the height of the plot as its range. */
  readonly fittedY = computed(() => {
    const scale = this.yScale();
    return scale ? fitY(scale, this.height()) : null;
  });

  /** Width of a category, for band scales. */
  readonly bandWidth = computed(() => bandwidth(this.fittedX()));
  /** Height of a category, for band scales. */
  readonly bandHeight = computed(() => bandwidth(this.fittedY()));

  /** Where the pointer is in the viewport, while it is over the plot. */
  private readonly hovered = signal<Point | null>(null);

  /**
   * The values under the pointer, or `null` while it is not over the plot:
   * `@if (plot.pointer(); as at) { <line [attr.x1]="plot.x(at.x)" ... /> }`.
   */
  readonly pointer = computed(() => {
    const point = this.hovered();
    return point && this.valueAt(point);
  });

  protected readonly viewBox = computed(() => `0 0 ${this.width()} ${this.height()}`);

  private readonly svg = inject<ElementRef<SVGSVGElement>>(ElementRef).nativeElement;

  constructor() {
    const svg = this.svg;
    const destroyRef = inject(DestroyRef);
    // Has to know where the pointer is by the time that there is a tooltip.
    inject(Pointer);
    const zone = inject(NgZone);

    afterNextRender({
      earlyRead: () => {
        // An observer would only report the size after the plot has been drawn once.
        const { paddingLeft, paddingRight, paddingTop, paddingBottom } = getComputedStyle(svg);
        this.resize(
          svg.clientWidth - pixels(paddingLeft) - pixels(paddingRight),
          svg.clientHeight - pixels(paddingTop) - pixels(paddingBottom),
        );
        this.ready.set(true);
        if (typeof ResizeObserver !== 'undefined') {
          const observer = new ResizeObserver(([{ contentRect }]) =>
            this.resize(contentRect.width, contentRect.height),
          );
          observer.observe(svg);
          destroyRef.onDestroy(() => observer.disconnect());
        }
        // Listeners of the template would cause change detection, even if nothing reads the values.
        zone.runOutsideAngular(() => {
          const hover = ({ clientX, clientY }: Point) => this.hovered.set({ clientX, clientY });
          svg.addEventListener('pointermove', hover);
          // A tap doesn't move.
          svg.addEventListener('pointerdown', hover);
          svg.addEventListener('pointerleave', () => this.hovered.set(null));
        });
      },
    });
  }

  /** Horizontal position of a value. For band scales, that is the left edge of the band. */
  x(value: ScaleValue<X> | undefined): number {
    return position(this.fittedX(), value);
  }

  /** Vertical position of a value. For band scales, that is the top edge of the band. */
  y(value: ScaleValue<Y> | undefined): number {
    return position(this.fittedY(), value);
  }

  /**
   * The values where an event happened: `(click)="add(plot.valueAt($event))"`.
   *
   * Outside of the plotting area, these are the closest ones in it. For categories, it is the
   * closest category.
   */
  valueAt(point: Point): PlotValues<X, Y> {
    const { x, y } = this.positionOf(point);
    return { x: valueAt(this.fittedX(), x), y: valueAt(this.fittedY(), y) };
  }

  /** Where an event happened in the plotting area, also if CSS scales or moves the plot. */
  positionOf({ clientX, clientY }: Point): { x: number; y: number } {
    return new DOMPoint(clientX, clientY).matrixTransform(this.svg.getScreenCTM()?.inverse());
  }

  private resize(width: number, height: number): void {
    // Hidden elements have no size.
    if (width > 0 && height > 0) {
      this.size.set({ width, height });
    }
  }
}

function bandwidth(scale: PlotScale | null): number {
  return scale && isDiscrete(scale) ? scale.bandwidth() : 0;
}

function pixels(length: string): number {
  return parseFloat(length) || 0;
}
