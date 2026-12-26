import { Routes } from '@angular/router';
import { gallery } from './gallery';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./home').then((m) => m.Home), title: 'ngvz' },
  {
    path: 'charts/:id',
    canMatch: [(_, [, id]) => gallery.some((entry) => entry.id === id.path)],
    loadComponent: () => import('./studio/studio').then((m) => m.Studio),
    title: ({ params }) =>
      `${gallery.find(({ id }) => id === params['id'])?.title ?? 'Studio'} | ngvz`,
  },
  {
    path: 'guide',
    loadComponent: () => import('./guide').then((m) => m.Guide),
    title: 'Guide | ngvz',
  },
  {
    path: 'performance',
    loadComponent: () => import('./performance').then((m) => m.Performance),
    title: 'Performance | ngvz',
  },
  // Legacy redirects.
  { path: 'builder', redirectTo: 'charts/grouped-bar' },
  { path: 'build-your-own', redirectTo: 'guide' },
  { path: '**', redirectTo: '' },
];
