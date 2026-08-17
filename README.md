# Movie Watchlist API

An in-progress learning project built while following a backend tutorial. It is a JSON API for registering users, signing in, and managing a personal movie watchlist. The project currently uses Express, PostgreSQL through Prisma, JWT authentication, bcrypt password hashing, and Zod request validation.

This is intentionally documented as it exists today: some routes are complete enough to exercise, while others are tutorial placeholders. Start with the [setup and commands](COMMANDS.md), then see the [API reference](docs/API.md) and [architecture guide](docs/ARCHITECTURE.md).

## Current capabilities

| Area | State | Notes |
| --- | --- | --- |
| Authentication | Implemented | Register, login, and logout endpoints; passwords are hashed. |
| Watchlist | Partially implemented | Add, update, and remove items for the authenticated user. Only the add request is validated. |
| Movies | Placeholder | The routes return the request method only; no movie CRUD exists yet. |
| Database | Implemented | Prisma models and migration history exist for users, movies, and watchlist items. |
| Tests / production hardening | Not yet present | No test, lint, CI, global error handler, or health-check script is configured. |

## Quick start

Prerequisites: a recent Node.js LTS release, npm, and a PostgreSQL/Neon database URL.

1. Install packages:

   ```bash
   npm install
   ```

2. Create a `.env` file using the variables in [Environment](docs/ARCHITECTURE.md#environment). Never commit it.

3. Verify the schema, apply the migration history, and generate Prisma Client. Exact commands are in [COMMANDS.md](COMMANDS.md).

4. Register a user, copy its ID into `CREATOR_ID` if you want to run the movie seed, then start the API:

   ```bash
   npm run dev
   ```

The server currently listens on `http://localhost:5001` regardless of the `PORT` environment variable.

## Request flow

```text
HTTP request
  -> Express body parsers
  -> route (/auth, /movies, /watchlist)
  -> auth middleware for every /watchlist route
  -> Zod validation for POST /watchlist only
  -> controller
  -> Prisma Client + PostgreSQL
  -> JSON response
```

## Documentation map

- [docs/COMMANDS.md](COMMANDS.md) — setup, database workflow, development commands, and troubleshooting.
- [docs/API.md](docs/API.md) — implemented endpoints, request bodies, authentication, and response examples.
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — project structure, data model, runtime behavior, environment, and known gaps.
- [docs/LEARNING.md](docs/LEARNING.md) — learning path and official resources for each technology in this project.

## Conventions currently used

- Native ECMAScript modules (`"type": "module"`); local imports include the `.js` extension.
- IDs are UUID strings.
- Watchlist statuses are uppercase: `PLANNED`, `WATCHING`, `COMPLETED`, `DROPPED`.
- A bearer token is expected as `Authorization: Bearer <token>` for watchlist endpoints.

## Before treating this as production-ready

Resolve the Prisma version/configuration mismatch; add validation to auth and watchlist updates; make cookie authentication functional with a cookie parser; avoid returning JWTs in JSON if choosing cookie-based auth; add rate limiting, CORS, security headers, tests, and centralized error handling. Details and rationale are in the architecture guide.
