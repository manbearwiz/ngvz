import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { BubbleComponent, BubbleDatum } from 'ngvz';

@Component({
  selector: 'app-bubble-example',
  imports: [BubbleComponent],
  template: `<ngvz-bubble width="960" height="960" [nodes]="nodes.value()" />`,
})
export class BubbleExample {
  readonly nodes = httpResource(() => 'data/flare-flat.json', {
    parse: (json): BubbleDatum[] =>
      (json as { id: string; value: number }[])
        .filter(({ value }) => value)
        .map(({ id, value }) => {
          const dot = id.lastIndexOf('.');
          return { id, value, label: id.slice(dot + 1), group: id.slice(0, dot) };
        }),
  });
}
