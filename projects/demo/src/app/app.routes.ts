import { Routes } from '@angular/router';
import { ChartPage } from './chart-page';
import { charts } from './charts';
import { Home } from './home';

export const routes: Routes = [
  { path: '', component: Home, title: 'ngvz' },
  ...charts.map((chart) => ({
    path: `charts/${chart.id}`,
    component: ChartPage,
    title: `${chart.title} | ngvz`,
    data: { chart },
  })),
  { path: '**', redirectTo: '' },
];
