import { NgComponentOutlet, NgTemplateOutlet } from '@angular/common';
import { httpResource } from '@angular/common/http';
import {
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChildren,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Example } from './example';
import { composed, packaged } from './gallery';
import { PlainStep } from './story/1-plain';
import { CssStep } from './story/2-css';
import { MarksStep } from './story/3-marks';
import { DetailsStep } from './story/4-details';
import { OwnStep } from './story/5-own';
import { Editor } from './studio/editor';
import { read } from './studio/source';
import { transition } from './transition';

const steps = [
  {
    file: '5-own',
    component: OwnStep,
    title: 'Data visualizations you write like Angular',
    text: 'Templates draw marks, CSS handles style, and D3 only does the math—no option objects. This solar system is one short template. Scroll to see how it’s built.',
  },
  {
    file: '1-plain',
    component: PlainStep,
    title: 'Start with one element',
    text: 'Pass your data and get a scatter chart with axes, tooltips, and automatic resizing. Here are the planets plotted by distance from the sun and diameter.',
  },
  {
    file: '2-css',
    component: CssStep,
    title: 'Style with CSS',
    text: 'Charts inherit your page’s font, size, and color-scheme. A few CSS custom properties handle the palette and spacing.',
  },
  {
    file: '3-marks',
    component: MarksStep,
    title: 'Draw marks with a template',
    text: 'Swap default dots for any SVG—here, circles scaled and colored by planet. The slot infers your data’s exact type for autocomplete and strict template checking.',
  },
  {
    file: '4-details',
    component: DetailsStep,
    title: 'Add labels, ticks, and tooltips',
    text: 'Every detail is a typed template slot using standard pipes, @if, and bindings. Hover a planet to try the tooltip.',
  },
  {
    file: '5-own',
    component: OwnStep,
    title: 'Or build something completely custom',
    text: 'Every visualization is built from the same public primitives. D3 runs the math, Angular renders the SVG, and CSS animates the orbits.',
  },
];

@Component({
  selector: 'app-home',
  imports: [Editor, Example, NgComponentOutlet, NgTemplateOutlet, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  protected readonly packaged = packaged;
  protected readonly composed = composed;

  protected readonly steps = steps;
  protected readonly step = signal(0);
  protected readonly component = computed(() => steps[this.step()].component);

  private readonly sources = steps.map(({ file }) => httpResource.text(() => `story/${file}.ts`));
  /** The template and styles of the chart that is shown. */
  protected readonly code = computed(() => {
    const source = this.sources[this.step()];
    const { template, styles } = read(source.hasValue() ? source.value() : '');
    return styles
      ? `${template}\n\n<style>\n${styles.replace(/^(?=.)/gm, '  ')}\n</style>`
      : template;
  });

  private readonly articles = viewChildren<ElementRef<HTMLElement>>('article');
  private readonly injector = inject(Injector);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const elements = this.articles().map(({ nativeElement }) => nativeElement);
      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries.find(({ isIntersecting }) => isIntersecting);
          if (entry) {
            this.show(elements.indexOf(entry.target as HTMLElement));
          }
        },
        // The one at a line below the middle, where the text of small screens starts.
        { rootMargin: '-60% 0px -40%' },
      );
      elements.forEach((element) => observer.observe(element));
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  private show(step: number): void {
    if (step !== this.step()) {
      transition(() => {
        this.step.set(step);
        return new Promise<void>((resolve) =>
          afterNextRender(() => resolve(), { injector: this.injector }),
        );
      });
    }
  }
}
