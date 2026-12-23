import { Component, computed, signal } from '@angular/core';
import { TreemapComponent, type TreeNode } from 'ngvz';
import { disk } from './data';

@Component({
  selector: 'app-treemap-update',
  imports: [TreemapComponent],
  template: `
    <label>
      Backup
      <input
        #backup
        type="range"
        max="200"
        [value]="size()"
        (input)="size.set(backup.valueAsNumber)"
      />
      {{ size() }} GB
    </label>
    <ngvz-treemap width="480" height="300" [nodes]="data()" />
  `,
})
export class TreemapUpdate {
  readonly size = signal(50);

  readonly data = computed((): TreeNode => ({
    name: 'Computer',
    children: [disk, { name: 'Backup', size: this.size() }],
  }));
}
