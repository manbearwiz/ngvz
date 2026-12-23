import { NgComponentOutlet } from '@angular/common';
import { Component, input, resource } from '@angular/core';
import { ChartDocs } from './charts';

/** Loads and renders the live example of a chart. */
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
  readonly chart = input.required<ChartDocs>();

  protected readonly component = resource({
    params: () => this.chart(),
    loader: ({ params }) => params.load(),
  });
}
