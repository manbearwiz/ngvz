import { HttpClient } from '@angular/common/http';
import {
  ApplicationRef,
  Component,
  ComponentRef,
  DestroyRef,
  ElementRef,
  ErrorHandler,
  Type,
  effect,
  inject,
  input,
  output,
} from '@angular/core';
import { createApplication } from '@angular/platform-browser';
import { transition } from '../transition';

/**
 * Shows a component in an application of its own, so an error in it doesn't stop the page. It only
 * replaces the previous one when it is ready, so the chart doesn't flicker while its code changes.
 */
@Component({
  selector: 'app-preview',
  template: '',
  styles: `
    :host {
      display: grid;
      align-items: center;
    }

    // They are on top of each other until the new one is ready.
    :host ::ng-deep > * {
      grid-area: 1 / 1;
      min-width: 0;
    }
  `,
})
export class Preview {
  readonly component = input<Type<unknown>>();
  /** Whether to fade to the next component. */
  readonly animate = input(false);
  /** Emits the element of the component when it is ready. */
  readonly ready = output<HTMLElement>();
  readonly failed = output<string>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly application = createApplication({
    providers: [
      { provide: HttpClient, useValue: inject(HttpClient) },
      { provide: ErrorHandler, useValue: { handleError: (error: unknown) => this.fail(error) } },
    ],
  });
  private shown?: ComponentRef<unknown>;
  private next?: ComponentRef<unknown>;
  private destroyed = false;

  constructor() {
    effect(() => {
      const component = this.component();
      if (component) {
        void this.application.then((application) => this.show(application, component));
      }
    });
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      void this.application.then((application) => application.destroy());
    });
  }

  private async show(application: ApplicationRef, component: Type<unknown>): Promise<void> {
    if (this.destroyed || component !== this.component()) {
      return;
    }
    this.discard();
    const element = document.createElement('div');
    element.style.visibility = 'hidden';
    this.host.append(element);
    try {
      const next = application.bootstrap(component, element);
      this.next = next;
      next.onDestroy(() => element.remove());
      await application.whenStable();
      if (this.next === next && !this.destroyed) {
        const previous = this.shown;
        this.shown = next;
        this.next = undefined;
        const swap = () => {
          previous?.destroy();
          element.style.visibility = '';
        };
        if (previous && this.animate()) {
          transition(swap);
        } else {
          swap();
        }
        this.ready.emit(element);
      }
    } catch (error) {
      element.remove();
      this.fail(error);
    }
  }

  /** Keeps the previous component if the new one doesn't work. */
  private fail(error: unknown): void {
    this.discard();
    if (!this.destroyed) {
      this.failed.emit(error instanceof Error ? error.message : String(error));
    }
  }

  private discard(): void {
    const next = this.next;
    this.next = undefined;
    next?.destroy();
  }
}
