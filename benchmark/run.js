// Measures the apps of build.js in a Chromium browser. See README.md for what the numbers mean.
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { arch, cpus, platform } from 'node:os';
import { extname } from 'node:path';
import { gzipSync } from 'node:zlib';
import { chromium } from 'playwright-core';

const DIST = new URL('../dist/benchmark/', import.meta.url);
/** By the name of their build, with the packages whose versions matter. */
const LIBRARIES = {
  ngvz: { name: 'ngvz', packages: [] },
  'ngx-charts': { name: 'ngx-charts', packages: ['@swimlane/ngx-charts'] },
  unovis: { name: 'Unovis', packages: ['@unovis/angular'] },
  'angular-plotly': {
    name: 'Plotly',
    packages: ['plotly.js-basic-dist-min', 'angular-plotly.js'],
  },
  'ng2-charts': { name: 'Chart.js', canvas: true, packages: ['chart.js', 'ng2-charts'] },
  'ngx-echarts': { name: 'ECharts', canvas: true, packages: ['echarts', 'ngx-echarts'] },
};
/** Also the last release of ngvz, to see what has changed since. */
const BUILDS = [...Object.keys(LIBRARIES), 'released'].filter((build) =>
  existsSync(new URL(`${build}/browser/index.html`, DIST)),
);
const SCENARIOS = {
  lines: '5 lines of 1,000 points',
  dashboard: '24 bar charts of 12 bars',
  scatter1k: '1,000 points',
  scatter10k: '10,000 points',
};
/** All of them, or those that are asked for: `node run.js scatter1k`. */
const scenarios = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(SCENARIOS);
const ROUNDS = Number(process.env.ROUNDS ?? 3);
const UPDATES = 10;
const MOVES = 15;

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
/** Paths of the files that pages have asked for. */
const loaded = new Set();
const server = createServer(async (request, response) => {
  const path = `.${new URL(request.url, 'http://localhost').pathname}`;
  loaded.add(path);
  try {
    const file = await readFile(new URL(path.endsWith('/') ? `${path}index.html` : path, DIST));
    response.setHeader('Content-Type', TYPES[extname(path) || '.html'] ?? 'text/plain');
    response.end(file);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((resolve) => server.listen(0, 'localhost', resolve));
const origin = `http://localhost:${server.address().port}`;

const browser = await chromium.launch({
  channel: process.env.CHANNEL,
  executablePath: process.env.CHROME,
});

/** Time that the main thread has been busy for: scripts, styles, layout and painting. */
async function busy(client) {
  const { metrics } = await client.send('Performance.getMetrics');
  return metrics.find(({ name }) => name === 'TaskDuration').value * 1000;
}

/** Busy time of an action, including what it does later on, such as in timers. */
async function measure(page, client, action) {
  const start = await busy(client);
  await action();
  let last = await busy(client);
  for (;;) {
    await page.waitForTimeout(250);
    const now = await busy(client);
    // An idle page is busy for less than this too.
    if (now - last < 3) {
      return last - start;
    }
    last = now;
  }
}

async function run(library, scenario) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  await page.goto(`${origin}/${library}/browser/`);
  await page.waitForFunction(() => 'prepare' in window);
  await page.evaluate(([name, count]) => window.prepare(name, count), [scenario, UPDATES + 1]);
  const client = await page.context().newCDPSession(page);
  await client.send('Performance.enable');
  await page.waitForTimeout(200);

  const draw = (from, to) =>
    page.evaluate(
      async ([from, to]) => {
        const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
        for (let version = from; version <= to; version++) {
          window.draw(version);
          await frame();
          await frame();
        }
      },
      [from, to],
    );
  const first = await measure(page, client, () => draw(0, 0));
  const update = (await measure(page, client, () => draw(1, UPDATES))) / UPDATES;
  const hover =
    (await measure(page, client, async () => {
      for (let i = 0; i < MOVES; i++) {
        await page.mouse.move(80 + i * 12, 100 + i * 3);
        await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(resolve)));
      }
    })) / MOVES;
  await page.close();
  if (errors.length) {
    throw new Error(`${library}, ${scenario}: ${errors[0]}`);
  }
  return { first, update, hover };
}

/** Size of the scripts and styles that an app has loaded, compressed. */
async function size(library) {
  const files = [...loaded].filter(
    (path) => path.startsWith(`./${library}/`) && /\.(js|css)$/.test(path),
  );
  const sizes = await Promise.all(
    files.map(async (path) => gzipSync(await readFile(new URL(path, DIST))).length),
  );
  return sizes.reduce((sum, bytes) => sum + bytes, 0) / 1000;
}

/** By what is measured, then by scenario, then by library. */
const samples = {};
for (let turn = 0; turn < ROUNDS; turn++) {
  for (const scenario of scenarios) {
    // One after another, and in another order each round, so that none has an advantage.
    for (let i = 0; i < BUILDS.length; i++) {
      const library = BUILDS[(i + turn) % BUILDS.length];
      const result = await run(library, scenario);
      for (const [metric, value] of Object.entries(result)) {
        (((samples[metric] ??= {})[scenario] ??= {})[library] ??= []).push(value);
      }
    }
  }
}

const round = (value) => Number(value.toFixed(value < 10 ? 1 : 0));
const TITLES = { first: 'First draw', update: 'New data', hover: 'Moving the pointer' };
const charts = Object.entries(samples).flatMap(([metric, scenarios]) =>
  Object.entries(scenarios).map(([scenario, times]) => ({
    metric,
    title: SCENARIOS[scenario],
    values: BUILDS.map((library) => {
      const sorted = times[library].sort((a, b) => a - b);
      const median = sorted[Math.floor(sorted.length / 2)];
      return { library, value: round(median), low: round(sorted[0]), high: round(sorted.at(-1)) };
    }),
  })),
);
await run('none', 'lines');
const empty = await size('none');
charts.push({
  metric: 'size',
  title: 'Compressed scripts and styles',
  values: await Promise.all(
    BUILDS.map(async (library) => ({ library, value: round((await size(library)) - empty) })),
  ),
});

// For people, and the summary of a run on GitHub.
const row = (cells) => `| ${cells.join(' | ')} |`;
const names = BUILDS.map((build) => LIBRARIES[build]?.name ?? 'Last release of ngvz');
for (const [metric, title] of Object.entries({ ...TITLES, size: 'Size' })) {
  console.log(row([`${title} (${metric === 'size' ? 'kB' : 'ms'})`, ...names]));
  console.log(row(['---', ...names.map(() => '---:')]));
  for (const { title, values } of charts.filter((chart) => chart.metric === metric)) {
    const cells = values.map(({ value, low, high }) =>
      low === undefined ? value : `${value} (${low}–${high})`,
    );
    console.log(row([title, ...cells]));
  }
  console.log('');
}
const machine = `${browser.browserType().name()} ${browser.version()}, ${cpus()[0].model.trim()}, ${platform()} ${arch()}`;
console.log(machine);

// For the docs site.
const { packages } = JSON.parse(
  await readFile(new URL('package-lock.json', import.meta.url), 'utf8'),
);
const version = (name) => `${name} ${packages[`node_modules/${name}`].version}`;
const { GITHUB_REPOSITORY, GITHUB_RUN_ID } = process.env;
const results = {
  date: new Date().toISOString(),
  run: GITHUB_RUN_ID && `https://github.com/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}`,
  rounds: ROUNDS,
  machine,
  versions: ['@angular/core', ...Object.values(LIBRARIES).flatMap(({ packages }) => packages)].map(
    version,
  ),
  charts: charts.map(({ metric, title, values }) => ({
    metric,
    title,
    values: values
      .filter(({ library }) => library in LIBRARIES)
      .map(({ library, ...rest }) => ({
        id: LIBRARIES[library].name,
        canvas: !!LIBRARIES[library].canvas,
        ...rest,
      })),
  })),
};
await writeFile(new URL('results.json', DIST), JSON.stringify(results));

await browser.close();
server.close();
