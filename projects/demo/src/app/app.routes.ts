import { Routes } from '@angular/router';
import { charts } from './charts';
import { Home } from './home';

export const routes: Routes = [
  { path: '', component: Home, title: 'ngvz' },
  ...charts.map((chart) => ({
    path: `charts/${chart.id}`,
    loadComponent: () => import('./chart-page').then((m) => m.ChartPage),
    title: `${chart.title} | ngvz`,
    data: { chart },
  })),
  {
    path: 'builder',
    loadComponent: () => import('./builder/builder').then((m) => m.Builder),
    title: 'Chart builder | ngvz',
  },
  {
    path: 'build-your-own',
    loadComponent: () => import('./build-your-own').then((m) => m.BuildYourOwn),
    title: 'Build your own chart | ngvz',
  },
  { path: '**', redirectTo: '' },
];
