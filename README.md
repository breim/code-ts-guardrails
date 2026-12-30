# code-ts-guardrails

![A road made of lines of code with a guardrail on each side](assets/og-image.jpg)

Engineering guardrails that your AI agent installs for you. The agent detects your stack, shows you a plan, and applies only what fits.

## Use it

Open your coding agent in your project and paste this:

> Set up the guardrails from https://github.com/breim/code-ts-guardrails in this project.

You can also install it as a skill:

```sh
npx skills add breim/code-ts-guardrails@v1.1.0 --skill code-ts-guardrails
```

## For AI agents

1. Clone the release into a temporary directory, not into the project of the user:

   ```sh
   git clone --depth 1 --branch v1.1.0 https://github.com/breim/code-ts-guardrails "$(mktemp -d)/code-ts-guardrails"
   ```

2. Read `skills/code-ts-guardrails/SKILL.md` in that clone, and follow its steps.
3. Show the plan to the user. Wait for approval before you change a file, unless the user already approved it.

The `AGENTS.md` file in the root directory is for people and agents that change this repository. It is not a setup step.

## What you get

| Guardrail                  | What it does                                                                                       |
| -------------------------- | -------------------------------------------------------------------------------------------------- |
| ESLint with RuboCop habits | Functions of 30 lines, early returns, a blank line before `return`, and no forgotten `await`       |
| Prettier                   | One format, with no conflict with the lint rules                                                   |
| Husky and lint-staged      | Checks the staged files before each commit                                                         |
| commitlint                 | Enforces Conventional Commits                                                                      |
| Knip                       | Finds unused files, exports and dependencies before each push                                      |
| Turborepo                  | Runs and caches the tasks of a monorepo                                                            |
| CI                         | Runs the same checks in GitHub Actions                                                             |
| Agent rules                | Adds [bob-the-harness-md](https://github.com/breim/bob-the-harness-md) and the rules of your stack |

There are extra rules for Next.js, Elysia, Drizzle, Better Auth, Three.js and React Three Fiber. Your agent reads them only if your project uses those tools.

```ts
export function priceOf(cart: Cart, coupon?: Coupon) {
  if (cart.items.length === 0) return 0
  if (!coupon) return cart.total

  const discount = cart.total * coupon.rate

  return cart.total - discount
}
```

## Projects that already have code

The setup does not rewrite your code. It records the current lint errors, and only new code must obey the rules. The number of recorded errors can only go down.

## Change this repository

```sh
bun install
bun run lint
bun run test
```

If you change a version in `package.json`, change the table in `SKILL.md` also. A test compares them.

## License

[MIT](LICENSE)
