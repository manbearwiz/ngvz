import { httpResource } from '@angular/common/http';
import { Component, computed, input, linkedSignal, signal } from '@angular/core';
import { ChartDocs } from './charts';
import { Control } from './control';
import { Playground } from './playground';
import { RecipeView } from './recipe';
import { withInputs } from './source';

@Component({
  selector: 'app-chart-page',
  imports: [Control, Playground, RecipeView],
  templateUrl: './chart-page.html',
  styleUrl: './chart-page.scss',
})
export class ChartPage {
  readonly chart = input.required<ChartDocs>();

  /** Values of the controls that have been used. */
  protected readonly overrides = linkedSignal<ChartDocs, Record<string, unknown>>({
    source: this.chart,
    computation: () => ({}),
  });
  /** Changes when an input goes back to its default, which takes a new chart. */
  protected readonly generation = signal({});
  protected readonly changed = computed(() => Object.keys(this.overrides()).length > 0);

  private readonly source = httpResource.text(() => `examples/${this.chart().id}.example.ts`);
  protected readonly code = computed(() =>
    this.source.hasValue() ? withInputs(this.source.value(), this.overrides()) : null,
  );

  protected set(name: string, value: unknown): void {
    if (value !== undefined) {
      this.overrides.update((overrides) => ({ ...overrides, [name]: value }));
      return;
    }
    this.overrides.update((overrides) =>
      Object.fromEntries(Object.entries(overrides).filter(([key]) => key !== name)),
    );
    this.generation.set({});
  }

  protected reset(): void {
    this.overrides.set({});
    this.generation.set({});
  }
}
