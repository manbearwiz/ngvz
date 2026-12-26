import { Component, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { SCENARIOS, createRandom } from './data';
import { Chart, convert, providers } from './library';

type Input = ReturnType<typeof convert>;

@Component({
  selector: 'app-root',
  imports: [Chart],
  host: { '[class.small]': 'charts().length > 1' },
  template: `
    @for (chart of charts(); track $index) {
      <app-chart [chart]="chart" />
    }
  `,
})
class App {
  readonly charts = signal<Input[]>([]);

  constructor() {
    let versions: Input[][] = [];
    // Called by run.js. Creating and converting the data isn't measured, but drawing it is.
    Object.assign(window, {
      prepare: (name: string, count: number) => {
        const { charts, create } = SCENARIOS[name];
        const random = createRandom(1);
        versions = Array.from({ length: count }, () =>
          Array.from({ length: charts }, () => convert(create(random))),
        );
      },
      draw: (version: number) => this.charts.set(versions[version]),
    });
  }
}

bootstrapApplication(App, { providers });
