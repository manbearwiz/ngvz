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
  template: '<ngvz-pie [data]="data" />',
})
export class App {
  readonly data = [
    { id: 'Apples', value: 12 },
    { id: 'Pears', value: 7 },
  ];
}`;

  protected readonly slots = `<ngvz-pie #pie [data]="data" (markClick)="open($event.datum)">
  <svg:path *ngvzMark="let slice of pie" [attr.d]="slice.path" [style.fill]="slice.color" />
  <ng-container *ngvzLabel="let slice of pie">{{ slice.datum.id }}</ng-container>
  <p *ngvzTooltip="let slice of pie">{{ slice.share | percent }}</p>
</ngvz-pie>`;

  protected readonly css = `:root {
  --ngvz-color-1: #4e79a7;
  --ngvz-color-2: #f28e2b;
}

ngvz-line {
  height: 20rem;
  color: gray; /* axes, legend and labels */
}`;

  protected readonly plot = `<svg ngvzPlot #plot="ngvzPlot" [xScale]="age" [yScale]="score">
  <g ngvzAxis="bottom"></g>
  @for (player of players(); track player.id) {
    <circle r="4" [attr.cx]="plot.x(player.age)" [attr.cy]="plot.y(player.score)" />
  }
</svg>`;
}
