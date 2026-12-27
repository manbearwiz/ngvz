# Benchmark

Compares ngvz with other libraries for Angular:

- **SVG:** [ngx-charts](https://github.com/swimlane/ngx-charts), [Unovis](https://github.com/f5/unovis) and [angular-plotly.js](https://github.com/plotly/angular-plotly.js).
- **Canvas:** [ng2-charts](https://github.com/valor-software/ng2-charts) for Chart.js, and [ngx-echarts](https://github.com/xieziyu/ngx-echarts) for ECharts.

ApexCharts and Highcharts also render SVG, but aren't included because of the terms of their licenses.

## Results

They are on the [docs site](https://manbearwiz.github.io/ngvz/#/performance), and nobody types them in: GitHub Actions measures all libraries whenever the site is deployed. For pull requests that change ngvz, it only measures the new version and the last release, to show if it got slower. The numbers are in the summary of the [run](https://github.com/manbearwiz/ngvz/actions/workflows/benchmark.yml). Pull requests that change the benchmark measure everything. The machines vary, so look for large differences, and run it again before you trust one.

## What is measured

The time that the browser's main thread is busy, which is when a page can't respond: scripts, styles, layout and painting. It includes what a library does later on in timers. The numbers are medians, with the lowest and highest in brackets.

- **First draw:** the first charts after the page has loaded.
- **New data:** replacing all values, average of 10 times in a row.
- **Moving the pointer:** over a chart with a tooltip, average of 15 moves. An empty page takes about 1.2 ms of this.
- **Size:** what the library adds to the scripts that an app with only these chart types loads.

Every library draws the same data in the same space, with axes and tooltips, but without animations. Each uses the faster options that its documentation has for this, which are in `src/libraries`. Converting the data to the format of a library isn't included.

It leaves out the work of the graphics card, memory, and phones. ngx-charts has no scatter plot, so its bubble chart draws the points. Plotly can draw points with WebGL too, which isn't measured.

## Run it

It has its own packages, so that they don't get in the way of the rest of the workspace. Close other programs first.

```bash
npm ci
npm run build:lib # in the root folder, again after every change of ngvz

cd benchmark
npm ci
npm run build
CHANNEL=chrome npm start # or msedge, or CHROME=/path/to/chromium
```

`ROUNDS` sets how often everything is measured. The default is 3, which takes about four minutes. To find out if a change helps, measure less:

```bash
npm run build -- ngvz released # the current version and the last release
ROUNDS=5 npm start -- scatter1k lines # some of the scenarios in run.js
```

The results are also in `dist/benchmark/results.json`. To see them on the docs site, copy that file to `projects/demo/public/data` and run `npm start`, but don't commit it.
