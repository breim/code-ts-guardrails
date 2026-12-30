# Next.js

These rules are for Next.js 16. For an older version, read the upgrade guide before you apply them.

## Set up

1. Use the ESLint command directly. Next.js 16 removed `next lint`, and `next build` does not run a linter. If a script still calls `next lint`, run `npx @next/codemod@canary next-lint-to-eslint-cli .`.
2. Set the script `"typecheck": "next typegen && tsc --noEmit"`. The first command makes the route types that `tsc` needs. It also creates `tsconfig.json` and `next-env.d.ts` if they are absent. Add `next-env.d.ts` and `*.tsbuildinfo` to `.gitignore`. If the new `tsconfig.json` file has `"strict": false`, set it to `true` when `tsc` still passes. If `tsc` fails, keep `false` and list it in the report.
3. If the project reads environment variables, validate them with `@t3-oss/env-nextjs` and Zod. Import the env file in `next.config.ts`, so that a build fails when a variable is absent. Propose this in the plan, because it adds two dependencies.
4. If the names of the server variables are sensitive, put the server and client schemas in two files. A single file sends the server names to the browser.

## Agent rules

In a monorepo, write the path from the root directory, for example `apps/web/node_modules/next/dist/docs/`. If the project has no env module, leave out that line.

```md
- Before you write Next.js code, read the guide for the installed version in `node_modules/next/dist/docs/`.
- Use `proxy.ts`, not `middleware.ts`. Keep `middleware.ts` only if the code needs the edge runtime.
- Use the proxy only for a fast redirect. Check the session and the permission again next to the data, in each page, route handler and server action.
- Put database access and secrets in modules that start with `import 'server-only'`.
- Read environment variables from the env module, not from `process.env`.
- Use a server component by default. Add `'use client'` only to the smallest component that needs state, effects or browser APIs.
```
