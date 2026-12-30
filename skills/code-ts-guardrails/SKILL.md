---
name: code-ts-guardrails
description: Sets up engineering guardrails in a TypeScript or JavaScript project. Covers ESLint with RuboCop-style limits and spacing, Prettier, Husky, lint-staged, commitlint, Knip, Turborepo, CI and agent rules. Detects the stack (Next.js, Elysia, Drizzle, Better Auth, Three.js, React Three Fiber) and applies only what fits. Use when the user asks to set up, update or check guardrails, linting, git hooks or best practices.
---

# TypeScript guardrails

Do the six steps in order. All paths in this file are relative to this directory.

## Rules for the full setup

- Change no file before the user approves the plan. If the request already says to apply without a question, show the plan and continue.
- Read each file before you change it. Merge with the config that exists, and never replace it.
- If a project setting conflicts with a template, keep the project setting. List the conflict in the plan.
- Do not add a framework, a database or an auth library that the project does not use.
- In an existing project, do not change application code. If a guide recommends such a change, list it in the report as a suggestion.
- Do not run `eslint --fix` or `prettier --write` on a full existing project.
- Do not commit or push, unless the user asks for it.

## Step 1: Detect

Run these checks in the root directory of the project.

| Fact            | Where to look                                                                                                                                                                                                     |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Package manager | The `packageManager` field, then the lockfile: `bun.lock`, `pnpm-lock.yaml`, `package-lock.json`, `yarn.lock`. If there is none, ask the user. The default is Bun.                                                |
| Layout          | `workspaces` in `package.json` or a `pnpm-workspace.yaml` file means a monorepo.                                                                                                                                  |
| Age             | A new project has no commits, or only files that a scaffold tool made. If a person wrote application code, it is an existing project. If you are not sure, use existing, because that mode does not rewrite code. |
| Versions        | `node -v`, and the installed versions of `typescript`, `eslint` and `next`.                                                                                                                                       |
| Current tools   | Config files for ESLint, Prettier, Biome, Oxlint, Husky, Lefthook, pre-commit, commitlint, Knip and Turborepo. Also `AGENTS.md`, `CLAUDE.md`, `.editorconfig` and `.github/workflows`.                            |
| Stack           | The dependencies of each `package.json` file. Match them with the table below.                                                                                                                                    |

Read a stack guide only if its dependency is present.

| Dependency           | Guide                                                  | ESLint layers                       |
| -------------------- | ------------------------------------------------------ | ----------------------------------- |
| `typescript`         | [references/eslint.md](references/eslint.md)           | `typed.mjs`                         |
| `react`              | none                                                   | `react.mjs`                         |
| `next`               | [references/next.md](references/next.md)               | `react.mjs`, `next.mjs`             |
| `elysia`             | [references/elysia.md](references/elysia.md)           | none                                |
| `drizzle-orm`        | [references/drizzle.md](references/drizzle.md)         | `drizzle.mjs`                       |
| `better-auth`        | [references/better-auth.md](references/better-auth.md) | none                                |
| `three`              | [references/threejs.md](references/threejs.md)         | `three.mjs`                         |
| `@react-three/fiber` | [references/threejs.md](references/threejs.md)         | `react.mjs`, `three.mjs`, `r3f.mjs` |

If the user starts a new project and has not chosen a stack, propose these defaults: Next.js for the frontend, Elysia for the backend, Drizzle with PostgreSQL for data, Better Auth for login, Three.js for games, and Turborepo for a monorepo.

## Step 2: Decide

| If                                                      | Then                                                                                                                                          |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| The project has `.ts` files but no `typescript` package | Install 6.0.3. Do not install `latest`. It is version 7, and `typescript-eslint` supports only versions below 6.1.                            |
| `typescript` is 6.1 or later                            | Stop and tell the user. Do not downgrade without approval.                                                                                    |
| Node.js is older than 22.22.1                           | Stop and ask the user to upgrade. `lint-staged` 17 needs 22.22.1, and `eslint-plugin-unicorn` 81 needs 22.13.                                 |
| ESLint is version 9                                     | Propose version 10. If the user declines, remove `unicorn` from `base.mjs`. Its early return rule needs ESLint 10.4.                          |
| `eslint-config-next` is in use                          | Keep it. Do not add `react.mjs` or `next.mjs`, because it already registers those plugins. With ESLint 10 it must be version 16.4.0 or later. |
| Biome or Oxlint is in use                               | Ask the user: keep it, or change to ESLint with Prettier. If the user keeps it, skip the ESLint and Prettier parts.                           |
| Lefthook or pre-commit is in use                        | Keep it. Add the hook commands there, and do not install Husky.                                                                               |
| The project has only JavaScript files                   | Use the same ESLint layers, and install `typescript` 6.0.3 because `typescript-eslint` needs it. Skip the typecheck script.                   |

## Step 3: Plan

First read each guide that applies, because some guides have a decision for the plan. Then show one plan to the user with these parts:

1. The facts from step 1.
2. The packages to install, with exact versions from the table below.
3. The files to create and the files to change.
4. The conflicts, and the setting that you keep.
5. The parts that you skip, with the reason.

Ask for approval, unless the user already gave it. Name the two choices that the user can change: the function limit (30 lines, or 50 in tests and components) and the mode for existing code (gradual or strict).

## Step 4: Apply

Do the parts in this order. Read each guide when you get to it.

1. [references/eslint.md](references/eslint.md): ESLint, Prettier and TypeScript.
2. [references/turborepo.md](references/turborepo.md): only for a monorepo.
3. The stack guides from step 1.
4. [references/hooks.md](references/hooks.md): git hooks and CI.
5. [references/knip.md](references/knip.md): unused files, exports and dependencies. Do it after the hooks, because Knip reads their config files.
6. [references/agent-rules.md](references/agent-rules.md): `AGENTS.md`.

Tested versions on 2026-12-30. Install these exact versions as development dependencies. In a monorepo, the ESLint plugins are `dependencies` of the shared config package.

| Package                             | Version      | Needed for    |
| ----------------------------------- | ------------ | ------------- |
| `typescript`                        | 6.0.3        | All           |
| `eslint`                            | 10.17.0      | All           |
| `@eslint/js`                        | 10.0.1       | `base.mjs`    |
| `typescript-eslint`                 | 8.79.0       | `base.mjs`    |
| `@stylistic/eslint-plugin`          | 6.1.2        | `base.mjs`    |
| `eslint-config-prettier`            | 10.2.0       | `base.mjs`    |
| `eslint-plugin-unicorn`             | 81.0.2       | `base.mjs`    |
| `eslint-plugin-import-x`            | 4.20.5       | `base.mjs`    |
| `eslint-import-resolver-typescript` | 4.4.5        | `base.mjs`    |
| `globals`                           | 17.15.1      | `base.mjs`    |
| `eslint-plugin-react-hooks`         | 7.1.1        | `react.mjs`   |
| `@next/eslint-plugin-next`          | 16.5.3       | `next.mjs`    |
| `eslint-plugin-drizzle`             | 0.2.3        | `drizzle.mjs` |
| `@react-three/eslint-plugin`        | 1.0.0-beta.1 | `r3f.mjs`     |
| `prettier`                          | 3.10.3       | All           |
| `husky`                             | 9.1.7        | Hooks         |
| `lint-staged`                       | 17.7.1       | Hooks         |
| `@commitlint/cli`                   | 21.3.0       | Hooks         |
| `@commitlint/config-conventional`   | 21.3.0       | Hooks         |
| `knip`                              | 6.59.0       | All           |
| `turbo`                             | 2.11.18      | Monorepo      |

## Step 5: Verify

Run all of these checks. If a check fails, fix the cause and run it again. Do not loosen a rule to make a check pass.

1. Run the `lint`, `typecheck`, `knip` and `test` scripts. Run `format:check` if you added it. Each one must exit with code 0. If the project has no tests, say so in the report. Do not count an empty test run as a pass.
2. Create a temporary file in the source directory with a `return` directly after another statement. In a monorepo, do this in each package with code, and add `--continue` to the `turbo` command. The `lint` script must report `@stylistic/padding-line-between-statements` for that file. Delete the file.
3. Send `Bad message` to `commitlint` through standard input. It must fail. Send `feat: add guardrails`. It must pass.
4. Run `git config core.hooksPath`. It must print `.husky/_`. Husky exits with code 0 also when git rejects the change.
5. Read `git status`. Only the files from the plan can be different.

## Step 6: Report

Give the user one table with each part and its status: done, partial or skipped. Give the reason for each part that is not done. Then list the baseline numbers for existing code, and the commands that the user runs each day.

## If you run this again

First compare the project with the plan. Change only what is different. Do not add a second copy of a rule, a script, a hook line or a block in `AGENTS.md`. If a hook already runs an equivalent command, replace that command.

Never make the record of old errors larger. Do not run `--suppress-all` when an `eslint-suppressions.json` file exists, and do not increase `--max-issues`. If a check reports a new error in application code, that check stays red. List the error in the report, and do not correct it in the setup.

Keep the lines that the project added to the marked block in `AGENTS.md`. If nothing is different, say so and change no file.
