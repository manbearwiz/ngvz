import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { ForceDirectedComponent, GraphLink, GraphNode } from 'ngvz';

@Component({
  selector: 'app-force-directed-example',
  imports: [ForceDirectedComponent],
  template: `<ngvz-force-directed
    width="960"
    height="600"
    [nodes]="graph.value()?.nodes"
    [links]="graph.value()?.links"
  />`,
})
export class ForceDirectedExample {
  readonly graph = httpResource<{ nodes: GraphNode[]; links: GraphLink[] }>(
    () => 'data/miserables.json',
  );
}
