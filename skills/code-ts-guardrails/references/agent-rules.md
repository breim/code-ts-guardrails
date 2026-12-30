# Agent rules

`AGENTS.md` tells coding agents how to work in the project. It has two parts: the base rules and the stack rules.

## Base rules

The base rules come from [bob-the-harness-md](https://github.com/breim/bob-the-harness-md), pinned to one commit. Download the file and check its hash:

```sh
curl -fsSL -o AGENTS.md https://raw.githubusercontent.com/breim/bob-the-harness-md/cde79735581d36e2c7e717b04f392f33e6ab57fb/AGENTS.md
echo "4eaf5b32150702a1a04c55f5c8300a686649da30f5017b1b0dbe989cf42a0961  AGENTS.md" | shasum -a 256 -c -
```

The template for `.prettierignore` lists `AGENTS.md`, so that Prettier does not change this text. If the hash is different, delete the file, stop and tell the user. On Linux without `shasum`, use `sha256sum -c -`.

| The project has                   | Do this                                                                                                                                                                 |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| No `AGENTS.md` and no `CLAUDE.md` | Download the file to the root directory.                                                                                                                                |
| An `AGENTS.md` file               | Download the file to a temporary directory. Add only the sections that the project file does not cover. If two rules conflict, keep the project rule and tell the user. |
| Only a `CLAUDE.md` file           | Download the file. Then add the line `@AGENTS.md` at the top of `CLAUDE.md`. Claude Code reads `AGENTS.md` directly only if there is no `CLAUDE.md`.                    |

The base rules set the language of the artifacts to English and forbid AI attribution in commits. Name these two rules in the plan, because not all teams want them.

## Stack rules

Add one block at the end of `AGENTS.md`. Put in it only the lines that apply to the project. Each stack guide has a section with the name "Agent rules". Copy its lines into the block.

```md
<!-- code-ts-guardrails:start -->

## Project guardrails

- Before you finish a task, run `<lint>`, `<typecheck>` and `<test>`. Fix each error.
- Write a guard clause and return early. Do not wrap the body of a function in an `if`.
- Put a blank line before `return` and after a group of guard clauses.
- If a function is longer than 30 lines, extract a function with a clear name. Do not compress the code to fit.
- Do not disable a lint rule, add an entry to `eslint-suppressions.json`, or skip a git hook to make a check pass.
- If you fix a recorded lint error, run `eslint . --prune-suppressions` in the directory of that `eslint-suppressions.json` file.

<!-- code-ts-guardrails:end -->
```

Replace `<lint>`, `<typecheck>` and `<test>` with the real commands, for example `bun run lint`. Remove the last line if the project has no `eslint-suppressions.json` file.

If the block exists, replace its content. Do not add a second block. Do not change text outside the markers. Next.js can add its own managed block to this file. Keep that block also.
