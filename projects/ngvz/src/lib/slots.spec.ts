import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NGVZ_ORDINAL_COLORS } from './core/color-scale/color-scale';
import {
  NgvzLabelDirective,
  NgvzMarkDirective,
  NgvzTooltipDirective,
  NgvzXTickDirective,
  NgvzYTickDirective,
} from './core/chart/slots';
import { FillOrdinalDirective } from './core/fill-ordinal/fill-ordinal.directive';
import { Bar } from './core/types';
import { GroupedBarComponent } from './grouped-bar/grouped-bar.component';
import { PieComponent, PieSlice } from './pie/pie.component';

interface Fruit {
  id: string;
  value: number;
  /** Not part of PieDatum: the templates below only compile if slots know the type of the data. */
  note: string;
}

const fruits: Fruit[] = [
  { id: 'apple', value: 1, note: 'crisp' },
  { id: 'pear', value: 3, note: 'soft' },
];

@Component({
  imports: [
    FillOrdinalDirective,
    NgvzLabelDirective,
    NgvzMarkDirective,
    NgvzTooltipDirective,
    PieComponent,
  ],
  template: `
    <ngvz-pie
      #pie
      width="400"
      height="300"
      [data]="data()"
      (markClick)="clicked.set($event)"
      (markHover)="hovered.set($event)"
    >
      @if (customMark()) {
        <svg:g *ngvzMark="let slice of pie" class="custom">
          <path
            tabindex="0"
            [attr.d]="slice.path"
            [style.fill]="slice.color"
            [style.opacity]="hovered() === slice ? 1 : 0.5"
          ></path>
          <circle r="1" [ngvzFillOrdinal]="slice.datum.id"></circle>
        </svg:g>
      }
      @if (customLabel()) {
        <ng-container *ngvzLabel="let slice of pie">
          {{ slice.datum.note.toUpperCase() }}
          <svg:tspan>{{ slice.share.toFixed(2) }}</svg:tspan>
        </ng-container>
      }
      @if (customTooltip()) {
        <div *ngvzTooltip="let slice of pie">
          <b>{{ slice.datum.note }} {{ slice.datum.value }}</b>
          <ngvz-pie #nested class="nested" width="10" height="10" [data]="fruits">
            <ng-container *ngvzLabel="let inner of nested"
              >nested {{ inner.datum.note }}</ng-container
            >
          </ngvz-pie>
        </div>
      }
    </ngvz-pie>
  `,
})
class PieHost {
  readonly fruits = fruits;
  readonly data = signal(fruits);
  readonly customMark = signal(false);
  readonly customLabel = signal(false);
  readonly customTooltip = signal(false);
  readonly clicked = signal<PieSlice<Fruit> | null>(null);
  readonly hovered = signal<PieSlice<Fruit> | null>(null);
}

@Component({
  imports: [
    GroupedBarComponent,
    NgvzLabelDirective,
    NgvzMarkDirective,
    NgvzXTickDirective,
    NgvzYTickDirective,
  ],
  template: `
    <ngvz-grouped-bar
      #bars
      width="400"
      height="300"
      [data]="data"
      (markClick)="clicked.set($event)"
    >
      <svg:line *ngvzMark="let bar of bars" [attr.y2]="bar.height"></svg:line>
      <ng-container *ngvzLabel="let bar of bars">{{ bar.datum.code }}{{ bar.value }}</ng-container>
      <ng-container *ngvzXTick="let name of bars">{{ name.toUpperCase() }}</ng-container>
      <ng-container *ngvzYTick="let value of bars; let label = label"
        >{{ value.toFixed(1) }}|{{ label }}</ng-container
      >
    </ngvz-grouped-bar>
  `,
})
class BarHost {
  readonly data = [
    { name: 'one', code: '#', values: new Map([['a', 2000]]) },
    { name: 'two', code: '$', values: new Map([['a', 1000]]) },
  ];
  readonly clicked = signal<Bar | null>(null);
}

function setup() {
  const fixture = TestBed.createComponent(PieHost);
  const element: HTMLElement = fixture.nativeElement;
  fixture.detectChanges();
  const all = (selector: string) => Array.from(element.querySelectorAll<SVGElement>(selector));
  return {
    fixture,
    host: fixture.componentInstance,
    all,
    text: (selector: string) =>
      all(selector).map((e) => e.textContent!.trim().replace(/\s+/g, ' ')),
    fire: (target: Element, event: Event) => {
      target.dispatchEvent(event);
      fixture.detectChanges();
    },
  };
}

const enter = () => new MouseEvent('mouseenter', { clientX: 10, clientY: 20 });
const leave = () => new MouseEvent('mouseleave');

describe('slots', () => {
  it('leave the defaults alone when there are none', () => {
    const { all, text } = setup();
    expect(all('.custom, ngvz-tooltip')).toEqual([]);
    expect(text('text')).toEqual(['apple', 'pear']);
    expect(text('path > title')).toEqual(['apple 1', 'pear 3']);
  });

  it('replace the shapes, but keep the labels and titles', () => {
    const { fixture, host, all, text } = setup();
    host.customMark.set(true);
    fixture.detectChanges();
    expect(all('path')).toHaveLength(2);
    expect(all('.custom path')).toHaveLength(2);
    expect(all('.custom *').every((e) => e.namespaceURI === 'http://www.w3.org/2000/svg')).toBe(
      true,
    );
    expect(text('text')).toEqual(['apple', 'pear']);
    expect(text('title')).toEqual(['apple 1', 'pear 3']);

    host.customMark.set(false);
    fixture.detectChanges();
    expect(all('path')).toHaveLength(2);
    expect(all('.custom')).toEqual([]);
  });

  it('share the colors of the chart', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: NGVZ_ORDINAL_COLORS, useValue: ['red', 'green'] }],
    });
    const { fixture, host, all } = setup();
    host.customMark.set(true);
    fixture.detectChanges();
    expect(all('.custom path').map((e) => e.style.fill)).toEqual(['red', 'green']);
    expect(all('.custom circle').map((e) => e.style.fill)).toEqual(['red', 'green']);
  });

  it('fill the labels', () => {
    const { fixture, host, text } = setup();
    host.customLabel.set(true);
    fixture.detectChanges();
    expect(text('text')).toEqual(['CRISP 0.25', 'SOFT 0.75']);
  });

  it('replace the axis ticks of a chart, and add labels to bars', () => {
    const fixture = TestBed.createComponent(BarHost);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    const text = (selector: string) =>
      Array.from(element.querySelectorAll(selector), (e) => e.textContent!.trim());
    expect(text('.tick')).toEqual(expect.arrayContaining(['ONE', 'TWO', '0.0|0', '2000.0|2k']));
    expect(text('.value')).toEqual(['#2000', '$1000']);
    expect(element.querySelectorAll('line[y2="250"]')).toHaveLength(1);

    element
      .querySelector('line[y2="250"]')!
      .dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(fixture.componentInstance.clicked()).toMatchObject({ series: 'a', value: 2000 });
  });
});

describe('outputs', () => {
  it('report the clicked mark', () => {
    const { host, all, fire } = setup();
    fire(all('path')[1], new MouseEvent('click', { bubbles: true }));
    expect(host.clicked()?.datum.note).toBe('soft');
  });

  it('report the hovered mark, and null after leaving it', () => {
    const { fixture, host, all, fire } = setup();
    host.customMark.set(true);
    fixture.detectChanges();
    const mark = all('.custom')[0].parentElement!;
    fire(mark, enter());
    expect(host.hovered()?.datum.id).toBe('apple');
    expect(all('.custom path').map((e) => e.style.opacity)).toEqual(['1', '0.5']);
    fire(mark, leave());
    expect(host.hovered()).toBeNull();
  });

  it('report null when the hovered mark disappears', () => {
    const { fixture, host, all, fire } = setup();
    host.customMark.set(true);
    fixture.detectChanges();
    fire(all('.custom')[0].parentElement!, enter());
    host.data.set([fruits[1]]);
    fixture.detectChanges();
    expect(host.hovered()).toBeNull();
  });

  it('do not emit after the chart is gone', () => {
    const { fixture, all, fire } = setup();
    fire(all('path')[0].parentElement!, enter());
    expect(() => fixture.destroy()).not.toThrow();
  });
});

describe('tooltip', () => {
  function withTooltip() {
    const result = setup();
    result.host.customTooltip.set(true);
    result.fixture.detectChanges();
    return result;
  }

  it('replaces the title, and follows the pointer', () => {
    const { all, text, fire } = withTooltip();
    expect(all('title, ngvz-tooltip')).toEqual([]);

    const mark = all('path')[0].parentElement!;
    fire(mark, enter());
    expect(text('ngvz-tooltip b')).toEqual(['crisp 1']);
    expect(all('ngvz-tooltip')[0].style.left).toBe('22px');

    fire(mark, new MouseEvent('mousemove', { clientX: 30, clientY: 20 }));
    expect(all('ngvz-tooltip')[0].style.left).toBe('42px');

    fire(mark, leave());
    expect(all('ngvz-tooltip')).toEqual([]);
  });

  it('follows the data', () => {
    const { fixture, host, all, text, fire } = withTooltip();
    fire(all('path')[0].parentElement!, enter());
    host.data.set([{ ...fruits[0], value: 7 }, fruits[1]]);
    fixture.detectChanges();
    expect(text('ngvz-tooltip b')).toEqual(['crisp 7']);
  });

  it('shows for focused marks', () => {
    const { fixture, host, all, text, fire } = withTooltip();
    host.customMark.set(true);
    fixture.detectChanges();
    fire(all('.custom path')[1], new FocusEvent('focusin', { bubbles: true }));
    expect(text('ngvz-tooltip b')).toEqual(['soft 3']);
  });

  it('keeps the slots of a nested chart apart', () => {
    const { all, text, fire } = withTooltip();
    fire(all('path')[0].parentElement!, enter());
    expect(text('.nested text')).toEqual(['nested crisp', 'nested soft']);
    expect(text('text')).toEqual(expect.arrayContaining(['apple', 'pear']));
  });
});
