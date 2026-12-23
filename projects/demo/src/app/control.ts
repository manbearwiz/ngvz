import { Component, computed, input, output } from '@angular/core';
import {
  schemeAccent,
  schemeDark2,
  schemePaired,
  schemePastel1,
  schemeSet3,
  schemeTableau10,
} from 'd3-scale-chromatic';
import type { Margin } from 'ngvz';
import { InputDocs } from './charts';

const sides = ['top', 'right', 'bottom', 'left'] as const;

/** Edits an input of a chart, if its type is one that can be edited. */
@Component({
  selector: 'app-control',
  templateUrl: './control.html',
  styleUrl: './control.scss',
})
export class Control {
  readonly docs = input.required<InputDocs>();
  /** Current value. Falls back to the documented default. */
  readonly value = input<unknown>();
  /** Emits `undefined` to go back to the default. */
  readonly changed = output<unknown>();

  protected readonly sides = sides;
  protected readonly palettes: Record<string, readonly string[]> = {
    Set3: schemeSet3,
    Tableau10: schemeTableau10,
    Dark2: schemeDark2,
    Accent: schemeAccent,
    Paired: schemePaired,
    Pastel1: schemePastel1,
  };
  protected readonly paletteNames = Object.keys(this.palettes);

  protected readonly number = computed(() => {
    const value = Number(this.value() ?? this.docs().default);
    return Number.isNaN(value) ? null : value;
  });

  protected readonly boolean = computed(() => this.value() ?? this.docs().default === 'true');

  protected readonly text = computed(() => this.value() ?? '');

  protected readonly margin = computed((): Margin => {
    const [top, right, bottom, left] = this.docs().default?.match(/\d+/g)?.map(Number) ?? [];
    return (this.value() as Margin | undefined) ?? { top, right, bottom, left };
  });

  protected readonly colors = computed(() => this.value() as readonly string[] | undefined);

  /** Name of the selected palette. */
  protected readonly palette = computed(() => {
    const colors = this.colors();
    return colors
      ? (this.paletteNames.find((name) => this.palettes[name] === colors) ?? 'custom')
      : '';
  });

  protected setSide(side: keyof Margin, value: number): void {
    // An empty field is not a number.
    this.changed.emit({ ...this.margin(), [side]: value || 0 });
  }

  protected setColor(index: number, color: string): void {
    this.changed.emit(this.colors()?.map((old, i) => (i === index ? color : old)));
  }
}
