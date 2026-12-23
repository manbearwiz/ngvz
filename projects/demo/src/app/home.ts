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
import { Story, carbonDioxide, daylight, planets } from './story/stories';
import { Editor } from './studio/editor';
import { read } from './studio/source';
import { transition } from './transition';

const stories = [planets, daylight, carbonDioxide];

@Component({
  selector: 'app-home',
  imports: [Editor, Example, NgComponentOutlet, NgTemplateOutlet, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  protected readonly packaged = packaged;
  protected readonly composed = composed;

  protected readonly stories = stories;
  protected readonly story = signal(planets);
  protected readonly step = signal(0);
  protected readonly component = computed(() => this.story().steps[this.step()].component);

  /** By the path of the file. */
  private readonly sources = new Map(
    stories.flatMap(({ steps }) =>
      steps.map(({ file }) => [file, httpResource.text(() => `${file}.ts`)]),
    ),
  );
  /** The template and styles of the chart that is shown. */
  protected readonly code = computed(() => {
    const source = this.sources.get(this.story().steps[this.step()].file);
    const { template, styles } = read(source?.hasValue() ? source.value() : '');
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

  /** Stays at the same step, as all stories have the same ones. */
  protected tell(story: Story): void {
    this.change(() => this.story.set(story));
  }

  private show(step: number): void {
    if (step !== this.step()) {
      this.change(() => this.step.set(step));
    }
  }

  private change(update: () => void): void {
    transition(() => {
      update();
      return new Promise<void>((resolve) =>
        afterNextRender(() => resolve(), { injector: this.injector }),
      );
    });
  }
}
