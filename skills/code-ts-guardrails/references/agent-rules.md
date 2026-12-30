# Agent rules

`AGENTS.md` tells coding agents how to work in the project. It has two parts: the base rules and the stack rules.

## Base rules

The base rules come from [bob-the-harness-md](https://github.com/breim/bob-the-harness-md), pinned to one commit. Download the file to a temporary directory and check its hash. Do not write it to the project yet:

```sh
rules="$(mktemp -d)/AGENTS.md"
curl -fsSL -o "$rules" https://raw.githubusercontent.com/breim/bob-the-harness-md/cde79735581d36e2c7e717b04f392f33e6ab57fb/AGENTS.md
echo "4eaf5b32150702a1a04c55f5c8300a686649da30f5017b1b0dbe989cf42a0961  $rules" | shasum -a 256 -c -
```

If the hash is different, stop and tell the user. On Linux without `shasum`, use `sha256sum -c -`. Never overwrite an `AGENTS.md` file that exists. The template for `.prettierignore` lists `AGENTS.md`, so that Prettier does not change this text.

| The project has                   | Do this                                                                                                                                                                |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| No `AGENTS.md` and no `CLAUDE.md` | Copy the file to the root directory.                                                                                                                                   |
| An `AGENTS.md` file               | Add only the sections that the project file does not cover. If two rules conflict, keep the project rule and tell the user.                                            |
| Only a `CLAUDE.md` file           | Copy the file to the root directory. Then add the line `@AGENTS.md` at the top of `CLAUDE.md`. Claude Code reads `AGENTS.md` directly only if there is no `CLAUDE.md`. |

The base rules set the language of the artifacts to English and forbid AI attribution in commits. Name these two rules in the plan, because not all teams want them.

## Stack rules

Add one block at the end of `AGENTS.md`. Put in it only the lines that apply to the project. Each stack guide has a section with the name "Agent rules". Copy its lines into the block.

```md
<!-- code-ts-guardrails:start -->

## Project guardrails

- Before you finish a task, run `<lint>`, `<typecheck>` and `<test>`. Fix each error.
- Write a guard clause and return early. Do not wrap the body of a function in an `if`.
- Put a blank line before `return` and after a group of guard clauses.
- Await each promise, or return it. Do not start work in the background without error handling.
- If a function is longer than 30 lines (50 in tests and `.tsx` files), extract a function with a clear name. Do not compress the code to fit.
- Do not disable a lint rule, add an entry to `eslint-suppressions.json`, or skip a git hook to make a check pass.
- If you fix a recorded lint error, run `eslint . --prune-suppressions` in the directory of that `eslint-suppressions.json` file.

<!-- code-ts-guardrails:end -->
```

Replace `<lint>`, `<typecheck>` and `<test>` with the real commands, for example `bun run lint`. Remove the last line if the project has no `eslint-suppressions.json` file.

If the block exists, update the lines that came from this guide, and keep the lines that the project added. Do not add a second block. Do not change text outside the markers. Next.js can add its own managed block to this file. Keep that block also.
