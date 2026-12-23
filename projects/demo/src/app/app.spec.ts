import { reflectComponentType, Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import * as ngvz from 'ngvz';
import { routes } from './app.routes';
import { Builder } from './builder/builder';
import { defaults, generate, kinds, source } from './builder/generate';
import { charts } from './charts';
import { BeeswarmExample } from './examples/beeswarm.example';
import { IcicleExample } from './examples/icicle.example';
import { SparklineExample } from './examples/sparkline.example';
import { Playground } from './playground';
import { withInputs } from './source';

const ngvzType = (component: string) =>
  (ngvz as unknown as Record<string, Type<unknown>>)[component];

describe('chart documentation', () => {
  it('covers every chart of the library', () => {
    const exported = Object.keys(ngvz).filter((name) => name.endsWith('Component'));
    const buildingBlocks = [
      'AxisComponent',
      'LegendComponent',
      'PlotComponent',
      'TooltipComponent',
    ];
    expect([...charts.map((chart) => chart.component), ...buildingBlocks].sort()).toEqual(
      exported.sort(),
    );
  });

  it.each(charts)('lists the inputs of the $id chart', ({ component, inputs }) => {
    const actual = reflectComponentType(ngvzType(component))!.inputs.map(
      (input) => input.templateName,
    );
    expect(inputs.map((input) => input.name).sort()).toEqual(actual.sort());
  });
});

describe('live charts', () => {
  const data: Record<string, unknown> = {
    'data/ages.json': [{ age: '<5', population: 1 }],
    'data/cars.json': [{ name: 'a', mpg: 20, hp: 100 }],
    'data/flare-flat.json': [{ id: 'a' }, { id: 'a.b', value: 1 }],
    'data/flare-tree.json': { name: 'a', children: [{ name: 'b', size: 1 }] },
    'data/industry-unemployment.json': [{ date: '2000-01-01', a: 1, b: 2 }],
    'data/metro-unemployment.json': [
      { date: '2000-01-01', a: 1, b: 2 },
      { date: '2000-02-01', a: 2, b: 1 },
    ],
    'data/miserables.json': { nodes: [{ id: 'a', group: 1 }], links: [] },
    'data/state-population.json': [{ State: 'AL', Young: 1, Old: 2 }],
    'data/unemployment.json': [4, 6],
  };

  async function render(type: Type<unknown>, inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(type);
    Object.entries(inputs).forEach(([name, value]) => fixture.componentRef.setInput(name, value));
    const element: HTMLElement = fixture.nativeElement;
    await vi.waitFor(() => {
      fixture.detectChanges();
      TestBed.inject(HttpTestingController)
        .match(() => true)
        .forEach((request) => request.flush(data[request.request.url] as object));
      expect(element.querySelector('svg :is(path[d], rect, circle)')).not.toBeNull();
    });
    return { fixture, element };
  }

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClientTesting()] });
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
  });

  it.each(charts)('shows the $id chart like its example does', async (chart) => {
    const example = await render(await chart.load());
    const playground = await render(Playground, { chart });
    const chartOf = ({ element }: { element: HTMLElement }) =>
      element
        .querySelector(reflectComponentType(ngvzType(chart.component))!.selector)!
        .innerHTML.replace(/<!--.*?-->|ngvz-clip-\d+|_ng\w+-[\w-]+=""/g, '');
    expect(chartOf(playground)).toBe(chartOf(example));
  });

  it.each([
    [SparklineExample, 'td path[d]', 2],
    [BeeswarmExample, 'circle', 1],
    [IcicleExample, 'rect', 2],
  ])('draws the data of %s', async (type, selector, count) => {
    const { fixture, element } = await render(type);
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(element.querySelectorAll(selector)).toHaveLength(count);
    });
    expect(element.innerHTML).not.toMatch(/NaN|undefined/);
  });

  it.each(charts.flatMap((chart) => chart.recipes))('renders $file', async (recipe) => {
    const { fixture, element } = await render(await recipe.load());
    element.querySelector('button')?.click();
    expect(() => fixture.detectChanges()).not.toThrow();
  });
});

describe('withInputs', () => {
  const source = '  template: `<ngvz-pie width="960" [data]="data.value()" />`,';

  it('leaves the source alone without inputs', () => {
    expect(withInputs(source, {})).toBe(source);
  });

  it('replaces and adds attributes', () => {
    expect(withInputs(source, { width: 500, animate: false })).toBe(
      '  template: `<ngvz-pie [width]="500" [data]="data.value()" [animate]="false" />`,',
    );
  });

  it('keeps attributes without a value, unless they are replaced', () => {
    const flags = '  template: `<ngvz-area yLabel="a b" stacked utc />`,';
    expect(withInputs(flags, { stacked: false })).toBe(
      '  template: `<ngvz-area yLabel="a b" [stacked]="false" utc />`,',
    );
  });

  it('breaks long lines', () => {
    const position = { top: 1, right: 2, bottom: 3, left: 4 };
    expect(withInputs(source, { position, names: ['a'] })).toBe(
      [
        '  template: `<ngvz-pie',
        '    width="960"',
        '    [data]="data.value()"',
        '    [position]="{ top: 1, right: 2, bottom: 3, left: 4 }"',
        `    [names]="['a']"`,
        '  />`,',
      ].join('\n'),
    );
  });

  it('escapes text', () => {
    expect(withInputs(source, { label: '"`${' })).toContain('label="&quot;\\`\\${"');
  });
});

describe('pages', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding()), provideHttpClientTesting()],
    });
  });

  it('shows the live example and its source', async () => {
    const harness = await RouterTestingHarness.create('/charts/chord');
    TestBed.inject(HttpTestingController).expectOne('examples/chord.example.ts').flush('the code');
    await harness.fixture.whenStable();

    const element = harness.routeNativeElement!;
    await vi.waitFor(() => expect(element.querySelector('ngvz-chord path')).not.toBeNull());
    expect(element.querySelector('h1')!.textContent).toBe('Chord');
    expect(element.querySelector('pre')!.textContent).toBe('the code');
  });

  it('applies the controls to the chart and its code, and resets them', async () => {
    const harness = await RouterTestingHarness.create('/charts/chord');
    TestBed.inject(HttpTestingController)
      .expectOne('examples/chord.example.ts')
      .flush('  template: `<ngvz-chord [data]="data" />`,');
    const element = harness.routeNativeElement!;
    const labels = () => element.querySelectorAll('ngvz-chord .tick text').length;
    await vi.waitFor(() => expect(labels()).toBeGreaterThan(0));
    const before = labels();

    const step = element.querySelector<HTMLInputElement>('input[aria-label=tickStep]')!;
    step.value = '10000';
    step.dispatchEvent(new Event('input'));
    await harness.fixture.whenStable();
    expect(labels()).toBeLessThan(before);
    expect(element.querySelector('pre')!.textContent).toContain('[tickStep]="10000"');

    element.querySelector<HTMLButtonElement>('button')!.click();
    await harness.fixture.whenStable();
    expect(labels()).toBe(before);
    expect(element.querySelector('pre')!.textContent).not.toContain('tickStep');
  });

  it('shows charts made of the parts', async () => {
    const harness = await RouterTestingHarness.create('/build-your-own');
    const element = harness.routeNativeElement!;
    await vi.waitFor(() => {
      harness.detectChanges();
      expect(element.querySelectorAll('app-bar-example rect')).toHaveLength(5);
      expect(element.querySelectorAll('app-lollipop-example circle')).toHaveLength(6);
      expect(element.querySelectorAll('app-heatmap-example rect')).toHaveLength(7 * 24);
      expect(element.querySelectorAll('app-box-plot-example rect')).toHaveLength(3);
    });
  });

  it('links to every chart from the home page', async () => {
    const harness = await RouterTestingHarness.create('/');
    const links = harness.routeNativeElement!.querySelectorAll('a[href^="/charts/"]');
    expect(links).toHaveLength(charts.length);
  });
});

describe('chart builder', () => {
  function setup() {
    const fixture = TestBed.createComponent(Builder);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    const control = (label: string) =>
      Array.from(element.querySelectorAll('label'))
        .find(({ textContent }) => textContent?.trim() === label)
        ?.querySelector('input');
    return {
      control,
      preview: () => element.querySelector('.preview')!,
      text: (selector: string) => element.querySelector(selector)?.textContent?.trim(),
      click(label: string) {
        control(label)!.click();
        fixture.detectChanges();
      },
      type(field: HTMLInputElement | HTMLTextAreaElement, value: string) {
        field.value = value;
        field.dispatchEvent(new Event('input'));
        fixture.detectChanges();
      },
      table: () => element.querySelector('textarea')!,
    };
  }

  it.each(kinds)('shows $title with every option', ({ title }) => {
    const { click, control, preview, type } = setup();
    click(title);
    ['Stacked', 'Smooth curves', 'Legend', 'Labels', 'Styled tooltip']
      .filter((option) => control(option))
      .forEach(click);
    type(control('Title')!, "It's {{ a }} @if <b> &#64;");
    expect(preview().querySelector('h3')?.textContent).toBe("It's {{ a }} @if <b> &#64;");
    expect(preview().querySelector('svg :is(path[d], rect, circle)')).not.toBeNull();
    expect(preview().querySelector('ngvz-legend')).toBeNull();
  });

  it('writes a component', () => {
    const generated = generate(kinds[0], 'Day\tA\nMon\t1', {
      ...defaults,
      unit: '%',
      colors: ['#ff0000'],
    });
    expect(source(generated)).toBe(`import { Component } from '@angular/core';
import { CompactPipe, GroupedBarComponent, NgvzYTickDirective } from 'ngvz';

@Component({
  selector: 'app-my-chart',
  imports: [CompactPipe, GroupedBarComponent, NgvzYTickDirective],
  template: \`
    <ngvz-grouped-bar #chart [data]="data">
      <ng-container *ngvzYTick="let value of chart">{{ value | ngvzCompact }}%</ng-container>
    </ngvz-grouped-bar>
  \`,
  styles: \`
    ngvz-grouped-bar {
      height: 20rem;
      --ngvz-color-1: #ff0000;
    }
  \`,
})
export class MyChart {
  readonly data = [
    { name: 'Mon', values: new Map([['A', 1]]) },
  ];
}
`);
  });

  it('keeps the chart while its data has an error', () => {
    const { preview, table, text, type } = setup();
    type(table(), 'Day,A\nMon,1');
    expect(preview().querySelectorAll('rect')).toHaveLength(1);
    type(table(), 'Day,A\nMon,many');
    expect(preview().querySelectorAll('rect')).toHaveLength(1);
    expect(text('.error')).toBe('“many” should be a number.');
  });

  it('takes data along to the charts that can show it', () => {
    const { click, table, type } = setup();
    type(table(), 'Day,A\nMon,1');
    click('Pie or donut');
    expect(table().value).toBe('Day,A\nMon,1');
    click('Lines');
    expect(table().value).toContain('2026-01');
    click('Bars');
    expect(table().value).toBe('Day,A\nMon,1');
  });
});
