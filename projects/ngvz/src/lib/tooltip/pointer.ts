import { isPlatformBrowser } from '@angular/common';
import { DOCUMENT, DestroyRef, Injectable, NgZone, PLATFORM_ID, inject } from '@angular/core';

/** Position of the pointer in the viewport, without causing change detection. */
@Injectable({ providedIn: 'root' })
export class Pointer {
  x = 0;
  y = 0;

  private readonly listeners = new Set<() => void>();

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) {
      return;
    }
    const document = inject(DOCUMENT);
    const abort = new AbortController();
    inject(DestroyRef).onDestroy(() => abort.abort());

    const update = ({ clientX, clientY }: MouseEvent) => {
      this.x = clientX;
      this.y = clientY;
      this.listeners.forEach((listener) => listener());
    };
    const options = { capture: true, passive: true, signal: abort.signal };
    inject(NgZone).runOutsideAngular(() => {
      for (const type of ['pointermove', 'pointerdown'] as const) {
        document.addEventListener(type, update, options);
      }
    });
  }

  /** Calls the listener after every move. Returns a function to stop it. */
  onMove(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}
