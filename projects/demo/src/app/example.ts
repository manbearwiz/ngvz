import { NgComponentOutlet } from '@angular/common';
import { Component, input, resource } from '@angular/core';
import { Entry } from './gallery';

/** Loads and renders an entry of the gallery. */
@Component({
  selector: 'app-example',
  imports: [NgComponentOutlet],
  template: `
    @if (component.hasValue()) {
      <ng-container [ngComponentOutlet]="component.value()" />
    }
  `,
})
export class Example {
  readonly entry = input.required<Entry>();

  protected readonly component = resource({
    params: () => this.entry().looks[0],
    loader: ({ params }) => params.load(),
  });
}
