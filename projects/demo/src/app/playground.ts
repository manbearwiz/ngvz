import { NgComponentOutlet } from '@angular/common';
import {
  Component,
  Injector,
  Type,
  computed,
  inject,
  input,
  resource,
  runInInjectionContext,
} from '@angular/core';
import { ChartDocs } from './charts';

/** Renders a chart with the data of its example, and inputs that can be overridden. */
@Component({
  selector: 'app-playground',
  imports: [NgComponentOutlet],
  template: `
    @if (component.hasValue()) {
      @for (key of [generation()]; track key) {
        <ng-container
          [ngComponentOutlet]="component.value().type"
          [ngComponentOutletInputs]="args()"
        />
      }
    }
  `,
  host: { '[style]': 'chart().style' },
})
export class Playground {
  readonly chart = input.required<ChartDocs>();
  readonly overrides = input<Record<string, unknown>>({});
  /** The chart is created anew when this changes, to get the defaults of its inputs back. */
  readonly generation = input<unknown>();

  private readonly injector = inject(Injector);

  protected readonly component = resource({
    params: () => this.chart(),
    loader: async ({ params }) => {
      const [Example, ngvz] = await Promise.all([params.load(), import('ngvz')]);
      return {
        type: (ngvz as unknown as Record<string, Type<unknown>>)[params.component],
        // Only its fields are of interest, so it doesn't have to be rendered.
        example: runInInjectionContext(this.injector, () => new Example()),
      };
    },
  });

  protected readonly args = computed(() => ({
    ...this.chart().attributes,
    ...(this.component.hasValue() ? this.chart().bindings(this.component.value().example) : {}),
    ...this.overrides(),
  }));
}
