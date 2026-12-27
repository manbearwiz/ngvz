import { DatePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  BarComponent,
  BarItem,
  NgvzLabelDirective,
  NgvzMarkDirective,
  NgvzTooltipDirective,
} from 'ngvz';

/** What a library took, or how large it is. */
interface Result extends BarItem {
  canvas: boolean;
  low?: number;
  high?: number;
}

/** Written by benchmark/run.js. */
interface Results {
  date: string;
  /** Page of the run on GitHub. */
  run?: string;
  rounds: number;
  machine: string;
  versions: string[];
  charts: { metric: string; title: string; values: Result[] }[];
}

const metrics = [
  {
    id: 'first',
    title: 'First draw',
    text: 'The first charts after a page has loaded, in milliseconds.',
  },
  {
    id: 'update',
    title: 'New data',
    text: 'Replacing every value of the charts, in milliseconds.',
  },
  {
    id: 'hover',
    title: 'Moving the pointer',
    text: 'Each move over a chart with a tooltip, in milliseconds.',
  },
  {
    id: 'size',
    title: 'Size',
    text: 'What the library adds to an app with line, bar and scatter charts, in kilobytes.',
  },
];

@Component({
  selector: 'app-performance',
  imports: [
    BarComponent,
    DatePipe,
    NgvzLabelDirective,
    NgvzMarkDirective,
    NgvzTooltipDirective,
    RouterLink,
  ],
  templateUrl: './performance.html',
  styleUrl: './performance.scss',
})
export class Performance {
  private readonly response = httpResource<Results>(() => 'data/results.json');
  protected readonly loading = this.response.isLoading;
  /** Only there on the published site, as they are measured when it's deployed. */
  protected readonly results = computed(() =>
    this.response.hasValue() ? this.response.value() : null,
  );
  /** The charts by what they measure, with the best library first, and a footnote for a canvas. */
  protected readonly sections = computed(() =>
    metrics.map((metric) => ({
      ...metric,
      charts: (this.results()?.charts ?? [])
        .filter((chart) => chart.metric === metric.id)
        .map(({ title, values }) => ({
          title,
          values: values
            .map((result) => ({ ...result, id: result.canvas ? `${result.id}*` : result.id }))
            .sort((a, b) => a.value - b.value),
        })),
    })),
  );
}
