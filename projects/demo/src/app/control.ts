import { Component, computed, input, output } from '@angular/core';
import { InputDocs } from './charts';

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
  readonly changed = output<unknown>();

  protected readonly number = computed(() => {
    const value = Number(this.value() ?? this.docs().default);
    return Number.isNaN(value) ? null : value;
  });

  protected readonly boolean = computed(() => this.value() ?? this.docs().default === 'true');
}
