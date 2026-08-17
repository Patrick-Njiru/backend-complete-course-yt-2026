# Commands and local setup

## First-time setup

```bash
npm install
```

Create `.env` locally (it is ignored by Git). Required variable names are documented in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#environment). At minimum, configure `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, and `NODE_ENV=development`.

The repository currently uses Prisma `7.9.1` for the CLI, Prisma Client, and the Neon adapter. Keep these packages on the same major version when updating them. Confirm the installed versions with:

```bash
npm ls prisma @prisma/client @prisma/adapter-neon --depth=0
```

## Everyday commands

| Goal | Command | Notes |
| --- | --- | --- |
| Start development server | `npm run dev` | Runs Nodemon on `src/server.js`; server currently binds to port `5001`. |
| Validate Prisma schema | `npx prisma validate` | Run after aligning Prisma versions. |
| Check migration state | `npx prisma migrate status` | Compares migration history with the configured database. |
| Create and apply a development migration | `npx prisma migrate dev --name <meaningful-name>` | Review generated SQL; never point this at production. |
| Generate Prisma Client | `npx prisma generate` | Needed after schema/client changes when not automatically run. |
| Open Prisma Studio | `npx prisma studio` | Local browser UI for inspecting database records. |
| Seed sample movies | `npm run seed:movies` | Set `CREATOR_ID` to an existing user UUID first. This is not idempotent. |
| Apply existing migrations in deployment | `npx prisma migrate deploy` | Use a controlled CI/deployment environment—not `migrate dev`. |

## Useful API checks

Register a user:

```bash
curl -X POST http://localhost:5001/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"name":"Ada","email":"ada@example.com","password":"replace-this-password"}'
```

Create a watchlist item (replace both placeholders):

```bash
curl -X POST http://localhost:5001/watchlist \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <token>' \
  -d '{"movieId":"<movie-uuid>","status":"PLANNED","rating":8}'
```

More endpoints and response shapes are in [docs/API.md](docs/API.md).

## Safety notes

- Do not run `prisma migrate reset` against a database you care about: it destroys data.
- Do not commit `.env`, database URLs, JWT secrets, or generated credentials.
- Inspect migration SQL before applying it. The existing migration history includes a table drop from the early tutorial work.
