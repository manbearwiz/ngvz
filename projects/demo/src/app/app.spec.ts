import { reflectComponentType, Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import * as ngvz from 'ngvz';
import { routes } from './app.routes';
import { charts } from './charts';
import { Playground } from './playground';
import { withInputs } from './source';

describe('chart documentation', () => {
  it('covers every chart of the library', () => {
    const exported = Object.keys(ngvz).filter((name) => name.endsWith('Component'));
    const buildingBlocks = ['AxisComponent', 'TextColumnComponent'];
    expect([...charts.map((chart) => chart.component), ...buildingBlocks].sort()).toEqual(
      exported.sort(),
    );
  });

  it.each(charts)('lists the inputs of the $id chart', ({ component, inputs }) => {
    const type = (ngvz as unknown as Record<string, Type<unknown>>)[component];
    const actual = reflectComponentType(type)!.inputs.map((input) => input.templateName);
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
    'data/metro-unemployment.json': [{ date: '2000-01-01', a: 1, b: 2 }],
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
      expect(element.querySelector('svg :is(path, rect, circle)')).not.toBeNull();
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
    const svg = ({ element }: { element: HTMLElement }) =>
      element
        .querySelector('svg')!
        .outerHTML.replace(/<!--.*?-->|ngvz-clip-\d+|_ng\w+-[\w-]+=""/g, '');
    expect(svg(playground)).toBe(svg(example));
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
    const margin = { top: 1, right: 2, bottom: 3, left: 4 };
    expect(withInputs(source, { margin, colors: ['#fff'] })).toBe(
      [
        '  template: `<ngvz-pie',
        '    width="960"',
        '    [data]="data.value()"',
        '    [margin]="{ top: 1, right: 2, bottom: 3, left: 4 }"',
        `    [colors]="['#fff']"`,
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
      .flush('  template: `<ngvz-chord width="960" height="960" [data]="data" />`,');
    const element = harness.routeNativeElement!;
    const svg = () => element.querySelector('ngvz-chord svg')!;
    await vi.waitFor(() => expect(svg()).not.toBeNull());
    const fill = () => svg().querySelector('path')!.style.fill;
    const before = fill();

    const width = element.querySelector<HTMLInputElement>('input[aria-label=width]')!;
    expect(width.value).toBe('960');
    width.value = '500';
    width.dispatchEvent(new Event('input'));
    const colors = element.querySelector<HTMLSelectElement>('select')!;
    colors.value = 'Dark2';
    colors.dispatchEvent(new Event('change'));
    await harness.fixture.whenStable();
    expect(svg().getAttribute('width')).toBe('500');
    expect(fill()).not.toBe(before);
    expect(element.querySelector('pre')!.textContent).toContain('[width]="500"');
    expect(element.querySelector('pre')!.textContent).toContain(`[colors]="['#1b9e77', `);

    // The default colors of this chart are its own, rather than those for undefined.
    colors.value = '';
    colors.dispatchEvent(new Event('change'));
    await harness.fixture.whenStable();
    expect(fill()).toBe(before);
    expect(svg().getAttribute('width')).toBe('500');

    element.querySelector<HTMLButtonElement>('button')!.click();
    await harness.fixture.whenStable();
    expect(svg().getAttribute('width')).toBe('960');
    expect(element.querySelector('pre')!.textContent).not.toContain('500');
  });

  it('shows a chart made of the building blocks', async () => {
    const harness = await RouterTestingHarness.create('/build-your-own');
    expect(harness.routeNativeElement!.querySelectorAll('app-lollipop path[d]')).toHaveLength(8);
  });

  it('links to every chart from the home page', async () => {
    const harness = await RouterTestingHarness.create('/');
    const links = harness.routeNativeElement!.querySelectorAll('a[href^="/charts/"]');
    expect(links).toHaveLength(charts.length);
  });
});
