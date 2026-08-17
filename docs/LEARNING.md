# Learning guide and resources

The project is a good small API for learning backend fundamentals. Work through the topics in roughly this order, and use each next feature as practice rather than trying to absorb every library at once.

## Core path

1. **Node.js and ES modules.** Learn how the Node runtime executes your server and why this project uses `import`/`export` and explicit `.js` file extensions. Start with the [Node.js ECMAScript modules guide](https://nodejs.org/api/esm.html).
2. **Express routing and middleware.** Follow a request from `server.js` to a route, then through auth/validation middleware and a controller. Read [Express routing](https://expressjs.com/en/guide/routing.html), [using middleware](https://expressjs.com/en/guide/using-middleware.html), and [error handling](https://expressjs.com/en/guide/error-handling.html).
3. **HTTP and REST.** Learn status codes, request methods, headers, JSON bodies, and idempotency. MDN’s [HTTP overview](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview) and [HTTP response status codes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status) are excellent references.
4. **PostgreSQL and relational data modeling.** Map the `User`, `Movie`, and `WatchlistItem` relationships onto tables, foreign keys, enums, and unique constraints. Use the official [PostgreSQL tutorial](https://www.postgresql.org/docs/current/tutorial.html).
5. **Prisma.** Study the schema first, then migrations and Prisma Client queries. Read [Prisma data modeling](https://www.prisma.io/docs/orm/prisma-schema/data-model), [Prisma Migrate](https://www.prisma.io/docs/orm/prisma-migrate), and [Prisma Client CRUD](https://www.prisma.io/docs/orm/prisma-client/queries/crud).
6. **Validation with Zod.** Compare raw `req.body` to `safeParse` results, especially coercion. Start with [Zod’s documentation](https://zod.dev/) and [basic usage](https://zod.dev/basics).
7. **Authentication.** Understand hashing versus encryption, JWT signing versus decoding, token expiry, cookies, and CSRF. Use the [bcryptjs README](https://github.com/dcodeIO/bcrypt.js), [jsonwebtoken README](https://github.com/auth0/node-jsonwebtoken/blob/master/README.md), and MDN’s [HTTP cookies guide](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies).

## How the dependencies appear in this code

| Technology | Role in this project | Suggested thing to try |
| --- | --- | --- |
| Express 5 | HTTP server, routes, middleware | Add a `GET /health` route and a final JSON 404 handler. |
| Prisma + PostgreSQL | Schema, migrations, and database queries | Add `@updatedAt` to `WatchlistItem`, create a migration, then observe the generated SQL. |
| Neon adapter / `pg` | Prisma driver connection to hosted PostgreSQL | Read [Prisma’s PostgreSQL connection guide](https://www.prisma.io/docs/orm/overview/databases/postgresql) and identify what the connection string contains without exposing it. |
| bcryptjs | Password hashing and comparison | Add input validation that rejects missing/overly long passwords; bcrypt input is limited to 72 bytes. |
| jsonwebtoken | JWT issue/verification | Change `JWT_EXPIRES_IN` to `7d`, log token expiry only in a safe local experiment, and test an expired token. |
| Zod | Server-side input validation | Make the validator assign `result.data` to `req.body`, then test a string `"8"` rating. |
| dotenv | Loads `.env` configuration | Move port selection to `process.env.PORT ?? 5001`. |
| Nodemon | Restarts development server on file changes | Notice which file changes restart the process and why it should not be used as a production process manager. |

## Recommended next features

Build these one at a time, with a manual test or automated test after each step:

1. Add Zod schemas for register, login, and update-watchlist requests.
2. Finish movie CRUD: list movies, get one by ID, create, update, and delete; decide who may mutate a movie.
3. Add `GET /watchlist` with related movie data, pagination, and optional status filtering.
4. Add a centralized error handler and consistent response schema.
5. Add automated tests using a separate test database; cover auth, ownership, duplicate prevention, validation, and error paths.
6. Add production safeguards: `helmet`, CORS rules for a known frontend origin, auth rate limiting, secure configuration validation, structured logs, and a health endpoint.

For security-oriented checklists, use the [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html), [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html), and [OWASP REST Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html).

## A productive way to learn from this repository

For every controller, answer four questions: what must the client send, what does middleware guarantee, what query is made, and what happens on failure? Then write a request in Postman, Insomnia, or `curl` for the happy path and two failure paths. That habit turns tutorial code into your own understanding.
