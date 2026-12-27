# Contributing

You need the Node version in `.nvmrc`.

```bash
npm ci
npm start # docs site on http://localhost:4200, reloads when the library changes
npm test
npm run lint
npm run format
npm run build
```

- `projects/ngvz` is the library. Set `OnPush` in its components, because it isn't the default in Angular 21.
- `projects/demo` is the docs site. Its studio renders files from `examples`, `recipes`, and `story` alongside live HTML/CSS editors and recompiles edits in the browser. `gallery.ts` registers entries. Tests verify `charts.ts` covers every chart input; `boolean` inputs and numeric inputs with a `range` get controls automatically. Other controls live in `studio/features.ts` and patch the code directly so hand edits stay intact. `npm start` uses library source; `npm run build` uses `dist/ngvz`.
- `benchmark` compares the performance of ngvz with other libraries. It has its own packages. CI runs it for the docs site, and for pull requests, where it only reports.

## Commit messages

Releases are automated with [semantic-release](https://github.com/semantic-release/semantic-release), so commits on `master` have to follow [Conventional Commits](https://www.conventionalcommits.org). When squashing a pull request, that applies to its title.

| Commit                                               | Release |
| ---------------------------------------------------- | ------- |
| `fix: ...`, `perf: ...`                              | patch   |
| `feat: ...`                                          | minor   |
| `feat!: ...`, or a `BREAKING CHANGE:` footer         | major   |
| `docs: ...`, `chore: ...`, `refactor: ...` and so on | none    |

## Releasing

Every push to `master` runs `.github/workflows/release.yml`, which publishes the package to npm, creates a GitHub release and deploys the docs site.

### One-time setup

1. **GitHub Pages:** in the repository's settings, under Pages, set the source to "GitHub Actions".
2. **npm:** the workflow authenticates with [trusted publishing](https://docs.npmjs.com/trusted-publishers), so there is no token to store. npm can only trust a workflow for a package that exists, so publish a `0.0.0` by hand first. This needs npm 11.15 or later, and two-factor authentication on your npm account.

   ```bash
   npm run build:lib
   npm login
   npm publish ./dist/ngvz
   npm trust github ngvz --file release.yml --repo manbearwiz/ngvz --allow-publish
   ```

   The next run of the workflow publishes `1.0.0`.

## Updating Angular

```bash
npx ng update @angular/core @angular/cli
```

Then add the new version to the peer dependencies in `projects/ngvz/package.json`, and the previous one to the `compat` matrix in `.github/workflows/ci.yml`, which tests the library with older versions. To drop a version, which is a breaking change, remove it from both.
