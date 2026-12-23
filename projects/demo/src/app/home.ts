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
    title: 'Charts you write like the rest of your Angular app',
    text: 'HTML for the layout, CSS for the style, and no options objects. This solar system is one short template. Scroll to see how you get there.',
  },
  {
    file: '1-plain',
    component: PlainStep,
    title: 'Start with one element',
    text: 'Give it your data, and you have a chart with axes that resizes with the page. Here are the planets, by their distance from the sun and their size.',
  },
  {
    file: '2-css',
    component: CssStep,
    title: 'Styled with CSS',
    text: 'Charts take the font, colors and size of the page that they are on. A few custom properties do the rest.',
  },
  {
    file: '3-marks',
    component: MarksStep,
    title: 'Drawn by your template',
    text: 'Replace the dots with any SVG, such as a circle in the size and color of the planet. The template knows the type of your data, so your editor completes it and the compiler checks it.',
  },
  {
    file: '4-details',
    component: DetailsStep,
    title: 'With the details that you want',
    text: 'Labels, ticks and tooltips are templates too, with the pipes, blocks and bindings that you know. Point at a planet.',
  },
  {
    file: '5-own',
    component: OwnStep,
    title: 'Or something nobody has seen before',
    text: 'All charts are made of parts that you can use yourself. D3 does the math, your template draws, and CSS makes it move.',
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
