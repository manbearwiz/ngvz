import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';

const { readFileSync } = await vi.importActual<{
  readFileSync: (path: string, encoding: 'utf8') => string;
}>('node:fs');
/** Text of a file of the app. */
export const sourceOfFile = (file: string) => readFileSync(`projects/demo/src/app/${file}`, 'utf8');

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

/** Answers all requests for the files of the site. */
export function answer(): void {
  TestBed.inject(HttpTestingController)
    .match(() => true)
    .forEach((test) =>
      test.flush((data[test.request.url] ?? sourceOfFile(test.request.url)) as object),
    );
}
