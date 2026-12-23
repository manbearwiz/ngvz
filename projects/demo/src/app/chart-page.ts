import { httpResource } from '@angular/common/http';
import { Component, input } from '@angular/core';
import { ChartDocs } from './charts';
import { Example } from './example';

@Component({
  selector: 'app-chart-page',
  imports: [Example],
  templateUrl: './chart-page.html',
  styleUrl: './chart-page.scss',
})
export class ChartPage {
  readonly chart = input.required<ChartDocs>();

  protected readonly source = httpResource.text(() => `examples/${this.chart().id}.example.ts`);
}
