import { Type, reflectComponentType } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import * as ngvz from 'ngvz';
import { routes } from './app.routes';
import { charts } from './charts';
import { BeeswarmExample } from './examples/beeswarm.example';
import { IcicleExample } from './examples/icicle.example';
import { SparklineExample } from './examples/sparkline.example';
import { gallery } from './gallery';
import { answer } from '../../testing';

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
  async function render(type: Type<unknown>) {
    const fixture = TestBed.createComponent(type);
    const element: HTMLElement = fixture.nativeElement;
    await vi.waitFor(() => {
      fixture.detectChanges();
      answer();
      expect(element.querySelector('svg :is(path[d], rect, circle)')).not.toBeNull();
    });
    return { fixture, element };
  }

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClientTesting()] });
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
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

  it.each(gallery.flatMap(({ looks }) => looks))('renders $file', async (look) => {
    const { fixture, element } = await render(await look.load());
    element.querySelector('button')?.click();
    expect(() => fixture.detectChanges()).not.toThrow();
  });
});

describe('pages', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding()), provideHttpClientTesting()],
    });
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe = vi.fn();
        unobserve = vi.fn();
        disconnect = vi.fn();
      },
    );
  });

  afterEach(() => vi.unstubAllGlobals());

  it('links to every chart from the home page', async () => {
    const harness = await RouterTestingHarness.create('/');
    const links = harness.routeNativeElement!.querySelectorAll('.gallery a');
    expect(Array.from(links, (link) => link.getAttribute('href'))).toEqual(
      gallery.map(({ id }) => `/charts/${id}`),
    );
  });

  it.each([
    ['daylight', 1, 'app-daylight'],
    ['carbon-dioxide', 2, 'app-carbon-dioxide'],
  ])('switches to the story %s', async (id, index, chart) => {
    const harness = await RouterTestingHarness.create('/');
    const page = harness.routeNativeElement!;
    expect(page.querySelector('.chart app-solar-system')).not.toBeNull();
    const other = page.querySelectorAll<HTMLElement>('.stories button')[index];
    other.click();
    harness.detectChanges();
    expect(other.getAttribute('aria-pressed')).toBe('true');
    expect(page.querySelector(`.chart ${chart}`)).not.toBeNull();
    expect(page.querySelector('article:last-child a')!.getAttribute('href')).toBe(`/charts/${id}`);
  });

  it('draws the results of the benchmark, with the best library first', async () => {
    const harness = await RouterTestingHarness.create('/performance');
    const page = harness.routeNativeElement!;
    const value = (id: string, value: number, canvas = false) => ({ id, value, canvas });
    TestBed.inject(HttpTestingController)
      .expectOne('data/results.json')
      .flush({
        date: '2026-01-02T12:00:00Z',
        run: 'https://github.com/run',
        rounds: 5,
        machine: 'Chrome',
        versions: ['a 1.0.0'],
        charts: [
          {
            metric: 'first',
            title: '1,000 points',
            values: [value('ngvz', 9), value('slow', 20), value('quick', 4, true)],
          },
        ],
      });
    await vi.waitFor(() => {
      harness.detectChanges();
      const labels = Array.from(page.querySelectorAll('[ngvzAxis="left"] .tick'), (tick) =>
        tick.textContent!.trim(),
      );
      expect(labels).toEqual(['quick*', 'ngvz', 'slow']);
    });
    expect(page.querySelectorAll('rect.own')).toHaveLength(1);
    expect(page.querySelectorAll('rect.canvas')).toHaveLength(1);
    expect(page.querySelector('a[href="https://github.com/run"]')).not.toBeNull();
  });

  it('says where the results of the benchmark are if there are none', async () => {
    const harness = await RouterTestingHarness.create('/performance');
    TestBed.inject(HttpTestingController)
      .expectOne('data/results.json')
      .flush('', { status: 404, statusText: 'Not Found' });
    await vi.waitFor(() => {
      harness.detectChanges();
      expect(harness.routeNativeElement!.textContent).toContain('Run the benchmark yourself');
    });
  });

  it.each([
    ['/charts/nothing', '/'],
    ['/builder', '/charts/grouped-bar'],
    ['/build-your-own', '/guide'],
  ])('goes from %s to %s', async (from, to) => {
    await RouterTestingHarness.create(from);
    expect(TestBed.inject(Router).url).toBe(to);
  });
});
