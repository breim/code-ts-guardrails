# Drizzle with PostgreSQL

These rules are for `drizzle-orm` 0.45 and `drizzle-kit` 0.31. Version 1 is a release candidate on 2026-12-30.

## Set up

1. Find the source of truth. If `drizzle-kit pull` makes the schema, the database is the source, and the migration rules below do not apply.
2. If `drizzle-kit` is absent, propose version 0.31.11 in the plan. `drizzle-kit migrate` also needs a PostgreSQL driver, for example `postgres` or `pg`. If pnpm stops with `ERR_PNPM_IGNORED_BUILDS`, permit only the `esbuild` versions that it names. If the user does not want these packages, skip steps 3 to 6 and leave out the agent rules about migrations.
3. If the TypeScript schema is the source, add the scripts:

   ```json
   {
     "db:generate": "drizzle-kit generate",
     "db:migrate": "drizzle-kit migrate"
   }
   ```

4. Make sure that `drizzle.config.ts` sets `dbCredentials`, for example `{ url: process.env.DATABASE_URL ?? '' }`. `drizzle-kit generate` works without it, but `drizzle-kit migrate` fails.
5. If the project has no migrations, do not make the first one. The database can already have the tables. Tell the user to decide.
6. Keep the migration directory in git. Add it to `.prettierignore`.
7. Add the `drizzle.mjs` layer. It rejects a `delete` or an `update` without `where`. It checks the names `db` and `tx`. If the project uses other names, change `drizzleObjectName`.

The Drizzle docs permit `drizzle-kit push` in production. This guide is stricter: it uses SQL files that a person can review.

## Agent rules

```md
- To change the schema, edit the TypeScript schema, run the `db:generate` script, read the SQL, and then run the `db:migrate` script.
- Do not edit a migration that is already applied. Add a new one.
- Do not run `drizzle-kit push` against a shared or production database.
- `drizzle-kit generate` can ask if a column is new or renamed. If it asks, stop and tell the user.
- Use `generatedAlwaysAsIdentity()` for integer keys, not `serial()`.
- Add an index to each foreign key column that a query filters or joins. PostgreSQL does not add it.
- Use `timestamp` with `{ withTimezone: true }`.
- Create one connection pool for each process and export it from one module.
- Put writes that depend on each other in `db.transaction()`, and use only `tx` in the callback.
```
