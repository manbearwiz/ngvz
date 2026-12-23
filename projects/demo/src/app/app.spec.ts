import { reflectComponentType, Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import * as ngvz from 'ngvz';
import { routes } from './app.routes';
import { charts } from './charts';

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
    expect(element.querySelector('h1')!.textContent).toBe('Chord');
    expect(element.querySelector('ngvz-chord path')).not.toBeNull();
    expect(element.querySelector('pre')!.textContent).toBe('the code');
  });

  it('links to every chart from the home page', async () => {
    const harness = await RouterTestingHarness.create('/');
    const links = harness.routeNativeElement!.querySelectorAll('a[href^="/charts/"]');
    expect(links).toHaveLength(charts.length);
  });
});
