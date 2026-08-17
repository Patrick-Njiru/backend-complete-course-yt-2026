# Architecture and project notes

## Purpose and scope

This repository is a learning API created alongside a YouTube backend tutorial. It models users, movies, and a per-user watchlist. Code is JavaScript (not TypeScript) and runs as Node.js ECMAScript modules.

## Project layout

| Location | Responsibility |
| --- | --- |
| `src/server.js` | Creates Express, registers middleware/routes, starts port `5001`, and shuts Prisma down after fatal process events. |
| `src/config/db.js` | Creates the shared Prisma Client using the Neon driver adapter. |
| `src/routes/` | Maps HTTP methods/paths to middleware and controllers. |
| `src/controllers/` | Implements auth and watchlist operations. `movieControlller.js` is empty and is not imported. |
| `src/middleware/` | JWT authentication and body validation. |
| `src/validators/` | Zod schema for adding a watchlist item. |
| `src/utils/` | JWT creation and conversion of Zod issues to the API error shape. |
| `prisma/schema.prisma` | Canonical application data model. |
| `prisma/migrations/` | SQL history used to evolve PostgreSQL. Do not casually edit applied migrations. |
| `prisma/seed.js` | Inserts ten sample movies owned by `CREATOR_ID`. It is insert-only, so running twice makes duplicate movies. |

## Runtime flow

```text
server.js
  ├─ loads environment variables and connects Prisma
  ├─ enables JSON and URL-encoded body parsing
  ├─ /auth      -> auth routes -> auth controller
  ├─ /movies    -> placeholder routes
  └─ /watchlist -> JWT middleware -> (POST only: Zod middleware) -> controller
                                         │
                                         └-> Prisma Client -> Neon/PostgreSQL
```

## Data model

```text
User 1 ── creates ── * Movie
User 1 ── owns ──── * WatchlistItem * ──── references ──── 1 Movie
```

### Models

| Model | Key fields | Important rules |
| --- | --- | --- |
| `User` | UUID `id`, `name`, unique `email`, hashed `password` | Deleting a user cascades to their movies and watchlist items. |
| `Movie` | UUID `id`, title, optional metadata, `createdBy` | Must have a creator user; deleting the creator cascades to movies. |
| `WatchlistItem` | UUID `id`, `userId`, `movieId`, status, optional rating/notes | `@@unique([userId, movieId])` prevents a user adding the same movie twice. Deleting user/movie cascades. |

The database enum is `PLANNED`, `WATCHING`, `COMPLETED`, or `DROPPED`. `updatedAt` currently has `@default(now())`; it is set on creation but does **not** automatically change on later updates. Prisma’s `@updatedAt` attribute would do that if added in the future.

## Environment

`.env` is ignored by Git and must stay secret. The repository expects these variable names:

| Variable | Used by | Notes |
| --- | --- | --- |
| `DATABASE_URL` | Prisma config, app database client, seed script | PostgreSQL/Neon connection string. |
| `DIRECT_URL` | Not used by current code | May be intended for migrations/direct connections. |
| `JWT_SECRET` | token signing and verification | Generate a strong random secret, e.g. `openssl rand -base64 32`. |
| `JWT_EXPIRES_IN` | token creation | Use a JSON Web Token duration such as `"7d"` or `"1h"`. |
| `CREATOR_ID` | seed script | UUID of an existing `User`; required to seed movies. |
| `NODE_ENV` | Prisma logging and cookie security | Use `development` locally and `production` when deployed. |
| `PORT` | Not used by current server | `server.js` currently hard-codes `5001`. |

Do not place real credentials in examples, commits, screenshots, or tutorial notes.

## Authentication behavior

1. Registration hashes the supplied password with bcrypt (10 salt rounds) and saves the user.
2. Registration/login signs a JWT whose payload contains `{ id: userId }`.
3. Both handlers set an HTTP-only `jwt` cookie and also return the token in JSON.
4. Watchlist middleware reads a bearer header first, verifies it with `JWT_SECRET`, confirms the user still exists, and assigns that user to `req.user`.

The current fallback expiry is `7`, which `jsonwebtoken` interprets as seconds—not seven days. Set `JWT_EXPIRES_IN=7d` to match the cookie’s seven-day `maxAge`.

## Known project issues

These are observations, not changes made by this documentation pass.

| Priority | Issue | Why it matters / recommended next step |
| --- | --- | --- |
| High | Cookie auth is incomplete. | Install/register `cookie-parser` before accessing `req.cookies`, or remove cookie fallback and rely on bearer tokens. Also choose one transport: returning a JWT in JSON weakens the benefit of an HTTP-only cookie. |
| High | Inputs for registration, login, and watchlist updates are unvalidated. | Add Zod schemas and use parsed data; validate UUID parameters, strings, password policy, status, rating, and notes. |
| High | Zod parse results are discarded. | In `validateRequest`, set `req.body = result.data` before `next()` so coercions actually reach controllers. |
| Medium | There is no central 404/error middleware. | Add an Express final not-found handler and a four-argument error handler. Wrap/forward async controller errors consistently. |
| Medium | CORS, security headers, rate limiting, and tests are absent. | Add these before exposing the API publicly. Login/register especially need rate limiting. |
| Medium | `PORT` is unused and a `SIGINT` handler is absent. | Use `process.env.PORT ?? 5001` and handle local Ctrl-C cleanly. |
| Low | Empty/misspelled `movieControlller.js` and placeholder movie routes remain. | Either implement actual movie CRUD or remove/rename the dead file to keep the route/controller structure clear. |
| Low | Response fields/codes are inconsistent (`Success` vs `success`, update `201`). | Establish an API response convention and use `200` for successful updates. |

## Operational notes

- The application connects to the database during startup. A failed connection invokes `process.exit(1)` inside `connectDB`.
- In `development`, Prisma logs queries, errors, and warnings; in other environments it logs errors only.
- `SIGTERM`, unhandled rejections, and uncaught exceptions close the HTTP server and disconnect Prisma. Errors raised before `server` exists need separate consideration if you later refactor startup.
- Current migrations include a destructive historical migration that drops an uppercase `USER` table. Treat migration history as immutable once shared or deployed; inspect generated SQL before applying it to important data.
