# Working on ngvz

[CONTRIBUTING.md](CONTRIBUTING.md) has the commands, the structure of the repository, and the rules for commit messages.

## Use little compute

- While you work, only run the tests of what you change: `npx ng test ngvz --no-watch --filter BarComponent`, or `npx ng test demo --no-watch --include '**/studio.spec.ts'`.
- Before you push, run every check once, at the same time: `npm run lint`, `npm run format:check`, `npm run test:lib`, `npm run test:demo`, and `npm run build`. Together they take as long as the slowest one.
- The tests use the source of the library. Only `npm run build:demo` and the benchmark need `npm run build:lib` first.
- Don't run the whole benchmark to compare two versions of ngvz. Measure the scenario that the change is about, with nothing else running.
- Push when the work is done, not after each step, because every push runs all checks and the benchmark again. In a stack of pull requests, finish the fix in the lowest one, carry it up, and push all branches at once.
- Don't wait for the benchmark of a pull request. It only reports.
- In WSL, work in a copy on the Linux file system. Lint takes about seven times as long on a Windows drive.
