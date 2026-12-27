import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-guide',
  imports: [RouterLink],
  templateUrl: './guide.html',
  styleUrl: './guide.scss',
})
export class Guide {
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

  protected readonly axes = `<ngvz-line [data]="cpu()" [xMin]="start" [xMax]="end" yMin="0" yMax="100" />
<ngvz-bar [data]="scores()" max="10" />`;

  protected readonly threshold = `<ngvz-scatter [data]="data" batchThreshold="Infinity" />`;

  protected readonly thresholdToken = `import { SCATTER_BATCH_THRESHOLD } from 'ngvz';

providers: [{ provide: SCATTER_BATCH_THRESHOLD, useValue: 2000 }]`;

  protected readonly plot = `<svg ngvzPlot #plot="ngvzPlot" [xScale]="age" [yScale]="score">
  <g ngvzAxis="bottom"></g>
  <g ngvzAxis="left"></g>
  @for (player of players(); track player.id) {
    <circle r="4" [attr.cx]="plot.x(player.age)" [attr.cy]="plot.y(player.score)" />
  }
</svg>`;

  protected readonly scales = `readonly age = scaleLinear().domain([18, 40]);
readonly score = scaleLinear().domain([0, 100]);`;
}
