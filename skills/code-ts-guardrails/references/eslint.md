# ESLint, Prettier and TypeScript

## Contents

- Layers
- The typed layer
- Single package
- Monorepo
- Existing ESLint config
- Prettier
- Gradual mode for existing code
- TypeScript
- RuboCop map

## Layers

Each file in `../templates/eslint/` is one layer. Copy `base.mjs` and only the layers that match the stack. Do not copy a layer that the project does not use.

`base.mjs` holds the limits in `thresholds`. If the user chose another function limit, change it there and only there.

Use `.mjs` for all ESLint config files. ESLint needs the extra package `jiti` to load a `.ts` config in Node.js.

## The typed layer

Add `typed.mjs` to each project with TypeScript. It reports a promise without `await`, `return`, `void` or `catch`. Its rule reads the types, so lint gets slower.

ESLint must find a `tsconfig.json` file that includes each checked file. The layer skips files such as `drizzle.config.ts`, because they are often not included. If ESLint reports that the project service did not find a file, do one of these:

- In a new project, add the directory to `include` in `tsconfig.json`.
- In an existing project, add the file pattern to `ignores` in `typed.mjs`, and list it in the report.

Do not add `void` or an empty `catch` only to make the rule pass. If a call must run in the background, use `void` and handle its errors in the called function.

## Single package

1. Copy the layers into an `eslint/` directory in the project.
2. Copy `../templates/eslint.config.mjs` to the root directory. Import each layer and add it after `base`:

   ```js
   import { defineConfig } from 'eslint/config'
   import base from './eslint/base.mjs'
   import drizzle from './eslint/drizzle.mjs'
   import typed from './eslint/typed.mjs'

   export default defineConfig(base, typed, drizzle)
   ```

3. Add the scripts:

   ```json
   {
     "lint": "eslint . --max-warnings 0",
     "typecheck": "tsc --noEmit",
     "format": "prettier --write .",
     "format:check": "prettier --check ."
   }
   ```

## Monorepo

1. Create the package `packages/eslint-config` and copy the layers into it. Use the package scope of the repository in its name, for example `@repo/eslint-config`.
2. Declare `eslint` and the ESLint plugins as `dependencies` of this package. The other packages do not declare the plugins.

   ```json
   {
     "name": "@repo/eslint-config",
     "version": "0.0.0",
     "private": true,
     "type": "module",
     "exports": { "./*": "./*.mjs" }
   }
   ```

3. In each package that has code, add an `eslint.config.mjs` file with only the layers of that package:

   ```js
   import { defineConfig } from 'eslint/config'
   import base from '@repo/eslint-config/base'
   import typed from '@repo/eslint-config/typed'

   export default defineConfig(base, typed)
   ```

4. In each of those packages, add `eslint` and the config package as development dependencies. Use `workspace:*` with Bun, pnpm and Yarn. Use `*` with npm.
5. In each of those packages, add the scripts `"lint": "eslint . --max-warnings 0"` and `"typecheck": "tsc --noEmit"`. `tsc` needs a `tsconfig.json` file and the `typescript` package. If one is absent, copy the compiler options of a similar package in the repository, or use `../templates/tsconfig.base.json`.
6. Add an `eslint.config.mjs` file with only `base` to the root directory also. It covers the config files in the root and in `packages/eslint-config`. Without it, the commit hook fails on those files.
7. In the root directory, install `eslint`, `prettier` and the config package, because `lint-staged` runs there. Add the script `"format": "prettier --write ."`.

## Existing ESLint config

Keep the current entries. Add the layers after them, because the last entry wins in flat config.

- If ESLint reports `Cannot redefine plugin`, the project already registers that plugin. Remove the duplicate from the layer that you copied.
- If the project already sets `no-restricted-syntax`, put its entries and the entries of `three.mjs` in one rule. A later entry replaces the earlier one.
- If the config is `.eslintrc`, migrate it to flat config first. ESLint 10 does not read `.eslintrc`.

## Prettier

If the project has a Prettier config, keep it, and add only the absent lines to `.prettierignore`. If not, copy `../templates/prettierrc.json` to `.prettierrc.json` and `../templates/prettierignore` to `.prettierignore`.

An existing project without a Prettier config still has a style. Read some source files first. If the code uses semicolons, double quotes, trailing commas or another indent, set those options in `.prettierrc.json` to match the code. Tell the user which options are different from the template.

Prettier owns the format. `@stylistic` owns only what Prettier does not set: blank lines, the space in comments and short JSX. `eslint-config-prettier` turns off 70 of its 88 rules, because Prettier does that work. Do not turn them on again. For example, `padded-blocks` asks for blank lines that Prettier removes.

`eslint-config-prettier` lists `curly` as a special rule. The option `multi-line` permits a guard on one line, for example `if (!user) return null`. If Prettier splits a long guard, ESLint adds the braces. For this reason `lint-staged` runs Prettier, then ESLint, then Prettier.

For a new project, run `format` one time. For an existing project without Prettier, do not format all files. `lint-staged` formats the files that each commit touches. Offer a separate commit that formats everything.

Run `prettier --check .` before you add the `format:check` script. If it fails, leave out the script and the CI step, and say so in the report.

## Gradual mode for existing code

For a new project, fix all errors. For an existing project, record the current errors one time, in the first setup. Then only new code must obey the rules:

```sh
eslint . --suppress-all
```

- If the project has an `eslint-suppressions.json` file, do not run this command. It would record new errors as old ones.
- In a monorepo, run it in each package that has an `eslint.config.mjs` file.
- Keep each `eslint-suppressions.json` file in git. If the file is empty, delete it.
- ESLint does not change the recorded errors, not even with `--fix`. If a file has a recorded error and gets a new error of the same rule, `--fix` does not correct the new one. Correct it by hand.
- If a file gets more errors of a rule than the record permits, `lint` fails. It then lists all errors of that rule in the file, the old ones also.
- If someone fixes a recorded error, `lint` fails until they run `eslint . --prune-suppressions` and commit the result. Thus the number can only go down.

If the user chose strict mode, run `eslint . --fix`, fix the rest by hand, and record nothing. Tell the user that the diff can be large.

## TypeScript

For a new project, copy `../templates/tsconfig.base.json` and extend it. Set `types` and `lib` for the runtime, for example `"types": ["bun"]`, or `"lib": ["DOM", "DOM.Iterable", "ESNext"]` for a browser. If a framework made the `tsconfig.json` file, keep its settings and add only the strict options that are absent.

For an existing project, do not change compiler options. List the strict options that are off, and let the user decide.

## RuboCop map

| RuboCop cop                         | RuboCop default | Rule here                                                                              | Limit here                        | Auto-fix |
| ----------------------------------- | --------------- | -------------------------------------------------------------------------------------- | --------------------------------- | -------- |
| `Metrics/MethodLength`              | 10              | `max-lines-per-function`                                                               | 30, or 50 in tests and components | No       |
| `Metrics/ClassLength`               | 100             | `max-lines` for the file. ESLint has no rule for a class.                              | 300                               | No       |
| `Metrics/ParameterLists`            | 5               | `max-params`                                                                           | 4                                 | No       |
| `Metrics/CyclomaticComplexity`      | 7               | `complexity`                                                                           | 10                                | No       |
| `Metrics/BlockNesting`              | 3               | `max-depth`                                                                            | 3                                 | No       |
| `Style/GuardClause`                 | On              | `unicorn/prefer-early-return`, `no-else-return`, `no-lonely-if`                        | On                                | Partial  |
| `Style/IfUnlessModifier`            | On              | `curly` with `multi-line` permits the one-line guard                                   | On                                | Yes      |
| `Layout/EmptyLineAfterGuardClause`  | On              | `@stylistic/padding-line-between-statements`                                           | On                                | Yes      |
| Blank line before `return`          | No cop          | `@stylistic/padding-line-between-statements`                                           | On                                | Yes      |
| `Layout/EmptyLineBetweenDefs`       | On              | `@stylistic/lines-between-class-members`, `@stylistic/padding-line-between-statements` | On                                | Yes      |
| `Layout/LeadingCommentSpace`        | On              | `@stylistic/spaced-comment`                                                            | On                                | Yes      |
| Blank line after the imports        | No cop          | `@stylistic/padding-line-between-statements`                                           | On                                | Yes      |
| `Layout/EmptyLinesAroundMethodBody` | On              | Prettier removes these lines                                                           | On                                | Yes      |

Blank lines and comments do not count in the limits. Thus the spacing rules never push a function over its limit.

`unicorn/prefer-early-return` reports an `if` that wraps two or more statements at the end of a function. It permits one statement.
