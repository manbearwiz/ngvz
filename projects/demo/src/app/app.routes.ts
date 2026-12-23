import { Routes } from '@angular/router';
import { BuildYourOwn } from './build-your-own';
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
  { path: 'build-your-own', component: BuildYourOwn, title: 'Build your own chart | ngvz' },
  { path: '**', redirectTo: '' },
];
