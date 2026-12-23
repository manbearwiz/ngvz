import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { charts } from './charts';
import { Example } from './example';

@Component({
  selector: 'app-home',
  imports: [Example, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  protected readonly charts = charts;

  protected readonly usage = `import { Component } from '@angular/core';
import { PieComponent } from 'ngvz';

@Component({
  selector: 'app-root',
  imports: [PieComponent],
  template: '<ngvz-pie width="400" height="400" [data]="data" />',
})
export class App {
  readonly data = [
    { id: 'Apples', value: 12 },
    { id: 'Pears', value: 7 },
  ];
}`;

  protected readonly slots = `<ngvz-pie #pie width="400" height="400" [data]="data" (markClick)="open($event.datum)">
  <svg:path *ngvzMark="let slice of pie" [attr.d]="slice.path" [style.fill]="slice.color" />
  <ng-container *ngvzLabel="let slice of pie">{{ slice.datum.id }}</ng-container>
  <p *ngvzTooltip="let slice of pie">{{ slice.share | percent }}</p>
</ngvz-pie>`;

  protected readonly palette = `providers: [
  { provide: NGVZ_ORDINAL_COLORS, useValue: ['#4e79a7', '#f28e2b', '#e15759'] },
]`;

  protected readonly css = `ngvz-scatter {
  color: white; /* axes and labels */
  --ngvz-background: black; /* separators, in charts that have them */
}`;
}
