import type { BarDatum, SeriesDatum, TreeNode } from 'ngvz';

export const fruits = [
  { id: 'Apples', value: 12, icon: '🍎', origin: 'Netherlands' },
  { id: 'Bananas', value: 9, icon: '🍌', origin: 'Ecuador' },
  { id: 'Cherries', value: 4, icon: '🍒', origin: 'Turkey' },
  { id: 'Grapes', value: 7, icon: '🍇', origin: 'Italy' },
];

export const languages = [
  { id: 'TypeScript', value: 38, group: 'web', since: 2012 },
  { id: 'JavaScript', value: 62, group: 'web', since: 1995 },
  { id: 'Python', value: 51, group: 'script', since: 1991 },
  { id: 'Ruby', value: 7, group: 'script', since: 1995 },
  { id: 'Rust', value: 13, group: 'system', since: 2015 },
  { id: 'Go', value: 14, group: 'system', since: 2009 },
];

export const sales: BarDatum[] = [
  { name: 'North', values: new Map(Object.entries({ Online: 42, Shops: 30 })) },
  { name: 'East', values: new Map(Object.entries({ Online: 28, Shops: 36 })) },
  { name: 'South', values: new Map(Object.entries({ Online: 35, Shops: 18 })) },
  { name: 'West', values: new Map(Object.entries({ Online: 22, Shops: 25 })) },
];

/** People who moved, from the row's city to the column's city. */
export const cities = ['Paris', 'Rome', 'Oslo'];
export const moves = [
  [20, 60, 40],
  [80, 10, 30],
  [20, 50, 30],
];

export const people = [
  { id: 'Ada', group: 'Lab' },
  { id: 'Grace', group: 'Lab' },
  { id: 'Alan', group: 'Lab' },
  { id: 'Edsger', group: 'Office' },
  { id: 'Barbara', group: 'Office' },
  { id: 'Donald', group: 'Office' },
];
export const friendships = [
  { source: 'Ada', target: 'Grace' },
  { source: 'Ada', target: 'Alan' },
  { source: 'Grace', target: 'Barbara' },
  { source: 'Barbara', target: 'Edsger' },
  { source: 'Edsger', target: 'Donald' },
  { source: 'Barbara', target: 'Donald' },
];

/** Response times in milliseconds. */
export const times = [
  112, 118, 121, 125, 131, 133, 134, 138, 140, 142, 143, 147, 151, 152, 158, 163, 171, 176, 188,
  194, 207, 221, 246, 268, 291,
];

export const planets = [
  { name: 'Mercury', type: 'rocky', x: 0.4, y: 4.9 },
  { name: 'Venus', type: 'rocky', x: 0.7, y: 12.1 },
  { name: 'Earth', type: 'rocky', x: 1, y: 12.8 },
  { name: 'Mars', type: 'rocky', x: 1.5, y: 6.8 },
  { name: 'Uranus', type: 'giant', x: 19.2, y: 50.7 },
  { name: 'Neptune', type: 'giant', x: 30, y: 49.2 },
  { name: 'Saturn', type: 'giant', x: 9.6, y: 116.5 },
];

export const animals = [
  { id: 'animals' },
  { id: 'animals.mammals' },
  { id: 'animals.mammals.cat' },
  { id: 'animals.mammals.dog' },
  { id: 'animals.mammals.whale' },
  { id: 'animals.birds' },
  { id: 'animals.birds.eagle' },
  { id: 'animals.birds.owl' },
  { id: 'animals.fish' },
  { id: 'animals.fish.salmon' },
  { id: 'animals.fish.tuna' },
];

export const disk: TreeNode = {
  name: 'Disk',
  children: [
    {
      name: 'Photos',
      children: [
        { name: 'Family', size: 40 },
        { name: 'Travel', size: 55 },
      ],
    },
    {
      name: 'Music',
      children: [
        { name: 'Jazz', size: 25 },
        { name: 'Rock', size: 30 },
      ],
    },
    { name: 'System', size: 35 },
  ],
};

/** Reads a list of items with a date and a number per series. */
export function toSeries(json: unknown): SeriesDatum[] {
  return (json as { date: string; [series: string]: string | number }[]).map(
    ({ date, ...values }) => ({
      x: new Date(date),
      values: new Map(Object.entries(values).map(([series, value]) => [series, Number(value)])),
    }),
  );
}

/** Skills of two players, from 0 to 100. */
export const skills: BarDatum[] = [
  { name: 'Pace', values: new Map(Object.entries({ Mia: 91, Leo: 68 })) },
  { name: 'Passing', values: new Map(Object.entries({ Mia: 72, Leo: 88 })) },
  { name: 'Shooting', values: new Map(Object.entries({ Mia: 85, Leo: 61 })) },
  { name: 'Defense', values: new Map(Object.entries({ Mia: 44, Leo: 82 })) },
  { name: 'Stamina', values: new Map(Object.entries({ Mia: 78, Leo: 75 })) },
];
