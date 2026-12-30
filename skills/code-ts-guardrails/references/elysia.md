# Elysia

These rules are for Elysia 1.4. Version 2 is a release candidate on 2026-12-30. If the project uses version 2, read its docs first.

## Set up

No extra tool is necessary. In a new project, validate the environment variables with a schema when the server starts, so that a bad config stops it before the first request. In an existing project, only suggest this.

For a new project, test the routes with `app.handle(new Request('http://localhost/path'))`. This needs no open port. Thus the module that builds the app must export it and must not call `listen`. Call `listen` in a different file.

## Agent rules

```md
- Chain all Elysia methods in one expression. A separate statement such as `app.get(...)` loses the inferred types.
- Do not reorder the calls in a chain. A hook applies only to the routes that come after it.
- Give each plugin a unique `name`, so that Elysia runs it one time only.
- A hook in a plugin is local by default. If an auth hook must protect the routes of the parent, set `{ as: 'scoped' }` or `{ as: 'global' }`, and write a test that expects status 401.
- Write each handler inline and destructure the context. Pass only the necessary values to a service. Do not pass the full context.
- Use one Elysia instance as the controller of each feature. Put business logic in a service that does not import the context type.
- Validate `body`, `query` and `params` with a schema on each route that reads them.
```
