import { reflectComponentType, Type, VERSION } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import * as ngvz from 'ngvz';
import { App } from './app';

it('uses the oldest Angular version that the library supports', () => {
  expect(VERSION.major).toBe('21');
});

it('renders every chart', async () => {
  const fixture = TestBed.createComponent(App);
  await fixture.whenStable();

  const charts = Object.values(ngvz)
    .map((value) => reflectComponentType(value as Type<unknown>)?.selector)
    .filter((selector) => selector?.startsWith('ngvz-'));
  expect(charts.length).toBeGreaterThan(0);
  for (const chart of charts) {
    const marks = fixture.nativeElement.querySelectorAll(
      `${chart} :is(path[d], rect[width], circle[r])`,
    );
    expect(marks.length, chart).toBeGreaterThan(0);
  }
});
