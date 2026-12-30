# Knip

Knip finds unused files, exports and dependencies in the full project.

1. Copy `../templates/knip.json` to the root directory. Add the script `"knip": "knip"`.
2. Run `knip`. First resolve the configuration hints, and then read the issues. An open hint can make used code look unused.
3. If Knip reports a file that is in use, add it as an `entry` pattern. Do not add it to `ignore`, because `ignore` hides the issue and does not correct the analysis.
4. In a monorepo, put the patterns below `workspaces`, with one key for each package.
5. For a new project, fix each issue. For an existing project, record the current number of issues in the script, for example `"knip": "knip --max-issues 42"`. Record it only in the first setup, and never increase it. Tell the user to decrease it over time. The number is only a total, so a new issue can hide behind an old one that someone corrected.

Do not put `knip --fix` in a git hook. The Knip docs warn that it can delete code in use while the config is not complete. A person can run it by hand and read the diff.

The ESLint layers import their plugins, so Knip sees those packages as used.
