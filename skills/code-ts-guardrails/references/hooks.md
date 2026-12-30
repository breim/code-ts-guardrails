# Git hooks and CI

## Hooks

1. If the project is not a git repository, ask the user before you run `git init`.
2. Add the script `"prepare": "husky"` and run it one time.
3. Copy the three files from `../templates/husky/` to `.husky/`. If a hook exists, keep its other lines. Replace a line that already runs an equivalent command, so that no check runs two times.
4. Copy `../templates/lint-staged.config.mjs` and `../templates/commitlint.config.mjs` to the root directory. If the project keeps its Prettier or ESLint in another tool, remove those commands.

| Hook         | Command                  | Reason                                                            |
| ------------ | ------------------------ | ----------------------------------------------------------------- |
| `pre-commit` | `lint-staged`            | It checks only the staged files, so it is fast.                   |
| `commit-msg` | `commitlint --edit "$1"` | It enforces Conventional Commits.                                 |
| `pre-push`   | `knip` and the typecheck | They read the full project, so they are too slow for each commit. |

Husky adds `node_modules/.bin` to the path. Thus the hooks need no `npx` or `bunx`, and they work with each package manager.

The `pre-push` hook calls the package scripts with `node --run`. Thus it works with each package manager, and the options stay in one place. If the project has no TypeScript, remove the typecheck line.

After you run `prepare`, make sure that `git config core.hooksPath` prints `.husky/_`. Husky exits with code 0 also when git rejects the change, and then no hook runs.

### Monorepo with gradual mode

`lint-staged` uses the config file that is nearest to each staged file, and it runs the tasks in that directory. ESLint reads `eslint-suppressions.json` only from the directory where it runs. Thus each package with an `eslint-suppressions.json` file needs its own `lint-staged.config.mjs` file:

```js
export { default } from '../../lint-staged.config.mjs'
```

Without this file, a commit that touches old code fails. The template gives Prettier the full path of the root `.prettierignore` file, so the ignored files stay ignored in each package.

## CI

Hooks run on one computer, and a person can skip them. CI is the gate that counts.

Look at `git remote -v` and at the `.github` directory. If there is no GitHub remote and no `.github` directory, skip CI and say so in the report.

If the project uses GitHub and has no workflow, copy `../templates/github/ci.yml` to `.github/workflows/ci.yml`. If it has a workflow, add only the absent steps to it.

- The template uses Bun. For pnpm, replace the `setup-bun` step with `pnpm/action-setup@73e46992e05b19abd31f2f3c20e0e7370d762115 # v6.1.1`. Put it before `setup-node`, use `pnpm install --frozen-lockfile`, and replace each `bun run` with `pnpm run`. For npm, remove the step, use `npm ci`, and replace each `bun run` with `npm run`.
- If a script in any package runs `bun`, for example `bun test`, keep the `setup-bun` step also. If `packageManager` is not Bun, replace `bun-version-file` with `bun-version` and a fixed version.
- Keep only the steps whose script exists in `package.json`.
- Pin each action to a full commit SHA. A tag can move.
