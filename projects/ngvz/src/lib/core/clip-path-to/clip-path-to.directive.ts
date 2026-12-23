import { Directive, ElementRef, Renderer2, afterRenderEffect, inject, input } from '@angular/core';

let nextId = 0;

/** Clips an SVG element to the outline of another element in the same coordinate system. */
@Directive({ selector: '[ngvzClipPathTo]' })
export class ClipPathToDirective {
  /** `null` leaves the element unclipped. */
  // Not SVGGraphicsElement: Angular types template references to SVG elements as HTMLElement.
  readonly ngvzClipPathTo = input.required<Element | null>();

  constructor() {
    const element = inject<ElementRef<SVGElement>>(ElementRef).nativeElement;
    const renderer = inject(Renderer2);
    // Generated ids, because ids derived from data collide when a page has several charts.
    const id = `ngvz-clip-${nextId++}`;

    afterRenderEffect({
      write: (onCleanup) => {
        const target = this.ngvzClipPathTo();
        if (!target) {
          return;
        }
        target.id ||= `${id}-target`;

        const clipPath: SVGClipPathElement = renderer.createElement('clipPath', 'svg');
        const use: SVGUseElement = renderer.createElement('use', 'svg');
        renderer.setAttribute(clipPath, 'id', id);
        renderer.setAttribute(use, 'href', `#${target.id}`);
        renderer.appendChild(clipPath, use);
        renderer.insertBefore(renderer.parentNode(element), clipPath, element);
        renderer.setAttribute(element, 'clip-path', `url(#${id})`);

        onCleanup(() => {
          clipPath.remove();
          renderer.removeAttribute(element, 'clip-path');
        });
      },
    });
  }
}
