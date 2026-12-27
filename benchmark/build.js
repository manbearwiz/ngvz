// Builds the app once per library, so that each can be measured, and its size compared, by itself.
// `node build.js ngvz released` only builds those two, and run.js only measures what is built.
import { spawn } from 'node:child_process';
import { readFile, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const { projects } = JSON.parse(await readFile(new URL('angular.json', import.meta.url), 'utf8'));
const only = process.argv.slice(2);
const libraries = Object.keys(projects.benchmark.architect.build.configurations).filter(
  // The size of a library is compared with an app that has none.
  (library) => !only.length || library === 'none' || only.includes(library),
);
const cli = new URL('node_modules/@angular/cli/bin/ng.js', import.meta.url);

await rm(new URL('../dist/benchmark', import.meta.url), { recursive: true, force: true });

const results = await Promise.all(
  libraries.map(async (library) => {
    const build = spawn(process.execPath, [fileURLToPath(cli), 'build', '-c', library]);
    let output = '';
    build.stdout.on('data', (data) => (output += data));
    build.stderr.on('data', (data) => (output += data));
    const code = await new Promise((resolve) => build.on('close', resolve));
    console.log(code ? `${library} failed\n${output}` : `${library} built`);
    // The last release may not have what the app uses by now. It's left out then.
    return library === 'released' ? 0 : code;
  }),
);
process.exitCode = results.some(Boolean) ? 1 : 0;
