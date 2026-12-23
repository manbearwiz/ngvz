import { Component, computed, signal } from '@angular/core';
import { SunburstComponent, type TreeNode } from 'ngvz';
import { disk } from './data';

@Component({
  selector: 'app-sunburst-update',
  imports: [SunburstComponent],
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
    <ngvz-sunburst width="400" height="400" [data]="data()" />
  `,
})
export class SunburstUpdate {
  readonly size = signal(50);

  readonly data = computed((): TreeNode => ({
    name: 'Computer',
    children: [disk, { name: 'Backup', size: this.size() }],
  }));
}
