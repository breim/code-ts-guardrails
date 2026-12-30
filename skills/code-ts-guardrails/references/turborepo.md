# Turborepo

Use this guide only for a monorepo. For a single package, plain scripts are sufficient.

1. If there is no `turbo.json` file, copy `../templates/turbo.json`. If there is one, add only the tasks that are absent.
2. Make sure that the root `package.json` file has a `packageManager` field. Turborepo needs it.
3. In the root `package.json` file, add the scripts that are absent. Keep a script that exists, and list the difference in the report:

   ```json
   {
     "build": "turbo run build",
     "dev": "turbo run dev",
     "lint": "turbo run lint",
     "typecheck": "turbo run typecheck",
     "test": "turbo run test"
   }
   ```

4. Add `.turbo` to `.gitignore`.

The `transit` task has no script. It lets `lint`, `typecheck` and `test` run in parallel, and it still makes their cache stale when a dependency changes.

- Set `outputs` for each task that writes files. If you do not, a cache hit restores nothing.
- List the environment variables that a build reads in the `env` key of the task. If you do not, the cache can return a build with old values.
- Keep `knip`, `format` and `format:check` as root scripts. They read the full repository, so do not run them for each package.
