# Better Auth

These rules are for Better Auth 1.7.

## Set up

1. With Drizzle, use the package `@better-auth/drizzle-adapter` and set `provider: 'pg'`. Transactions are off by default. If the driver supports them, set `transaction: true`.
2. Make the auth schema with the CLI: `auth generate`. Then make and apply the migration with the scripts from [drizzle.md](drizzle.md).
3. Set `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL` in the environment, and add both names without values to `.env.example`. A person makes the secret with `openssl rand -base64 32`. Do not write a secret in a file that git tracks.
4. Search the code for `disableCSRFCheck` and `disableOriginCheck`. If one is `true`, tell the user. These options remove the protection against forged requests.

With Elysia, mount the handler with `.mount(auth.handler)` and add a macro that calls `auth.api.getSession({ headers })` and returns `status(401)` without a session. With Next.js, put `nextCookies()` last in the `plugins` array.

## Agent rules

```md
- Do not edit the generated auth schema by hand. Change the auth config, and then run the CLI again.
- Do not set `disableCSRFCheck` or `disableOriginCheck` to `true`.
- List each extra origin in `trustedOrigins` with its protocol. Do not keep localhost in the production list.
- A direct call to `auth.api` skips the origin check. If a custom route changes data, send the request through `auth.handler` or call `isTrustedOrigin`.
- A session cookie is not proof of a session. Call `auth.api.getSession` before you return private data.
- The rate limiter keeps its data in memory by default. With more than one server or with serverless, set `rateLimit.storage` to `database` or `secondary-storage`.
- The rate limiter reads the client address from `X-Forwarded-For`. Make sure that the proxy overwrites this header.
```
