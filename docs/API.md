# API reference

Base URL while running locally: `http://localhost:5001`.

All responses are JSON. The API has no `/api` prefix and no health endpoint at present.

## Authentication

Watchlist endpoints require a JWT. Send it in the request header:

```http
Authorization: Bearer <token>
```

The code also attempts to support a `jwt` cookie, but `cookie-parser` is not installed or registered, so `req.cookies` is unavailable. Use the bearer header until that is changed.

### `POST /auth/register`

Creates a user, hashes their password, signs a token, and sends that token both as a response value and an HTTP-only cookie.

Request body (the route currently does not validate these fields before querying or storing them):

```json
{
  "name": "Ada Lovelace",
  "email": "ada@example.com",
  "password": "choose-a-strong-password"
}
```

Success (`201`):

```json
{
  "status": "success",
  "data": {
    "user": { "id": "uuid", "name": "Ada Lovelace", "email": "ada@example.com" },
    "token": "jwt"
  }
}
```

Known responses: `400` if the email already exists; `500` for an unexpected failure.

### `POST /auth/login`

Validates an email/password combination and issues a JWT.

```json
{
  "email": "ada@example.com",
  "password": "choose-a-strong-password"
}
```

Success (`200`):

```json
{
  "status": "success",
  "data": {
    "user": { "id": "uuid", "email": "ada@example.com" },
    "token": "jwt"
  }
}
```

Known responses: `401` for either an unknown email or invalid password; `500` for an unexpected failure.

### `POST /auth/logout`

Expires the `jwt` cookie and returns:

```json
{ "status": "success", "message": "Logged out successfully" }
```

This does not invalidate an already-issued bearer token; JWTs remain valid until their expiration.

## Watchlist

Every route below first verifies the JWT and loads the associated user from the database. A missing, invalid, expired, or deleted-user token returns `401`.

### `POST /watchlist`

Adds an existing movie to the authenticated user's watchlist.

```json
{
  "movieId": "a-valid-movie-uuid",
  "status": "PLANNED",
  "rating": 8,
  "notes": "Watch this weekend"
}
```

| Field | Required | Rules enforced by Zod |
| --- | --- | --- |
| `movieId` | Yes | UUID |
| `status` | No | `PLANNED`, `WATCHING`, `COMPLETED`, or `DROPPED` |
| `rating` | No | Integer from 1 through 10; numeric strings are accepted by the schema |
| `notes` | No | String |

Success (`201`) returns `{ "status": "Success", "data": { "watchlistItem": { ... } } }`.

Known responses: `400` validation error or duplicate watchlist item; `404` movie missing; `401` authentication failed.

> Implementation note: validation currently checks a coerced `rating` but does not replace `req.body` with Zod's parsed output. A JSON string rating may therefore pass Zod but still reach Prisma as a string. Send a JSON number for now.

### `PUT /watchlist/:id`

Updates an existing watchlist item by its **watchlist item ID**, not its movie ID. This endpoint has no Zod validation yet.

```json
{
  "status": "COMPLETED",
  "rating": 9,
  "notes": "Great soundtrack"
}
```

Success is currently `201` and returns the updated item. Expected API semantics would normally use `200` for this update.

Known responses: `404` if the watchlist item does not exist; `403` if it belongs to another user; `401` if authentication fails.

### `DELETE /watchlist/:id`

Deletes an existing watchlist item by its watchlist item ID.

Success (`200`):

```json
{ "status": "Success", "message": "Movie removed from watchlist" }
```

Known responses: `404` item missing; `403` owned by another user; `401` authentication failed.

## Movie placeholder routes

The following routes exist only as Express routing examples; none read or write the database yet:

| Method | Path | Current response |
| --- | --- | --- |
| GET | `/movies` | `{ "httpMethod": "get" }` |
| POST | `/movies` | `{ "httpMethod": "post" }` |
| PUT | `/movies` | `{ "httpMethod": "put" }` |
| DELETE | `/movies` | `{ "httpMethod": "delete" }` |

## Validation error shape

For `POST /watchlist`, Zod errors are formatted as an array:

```json
{
  "errors": [
    { "field": "movieId", "message": "Invalid UUID" },
    { "field": "rating", "message": "Rating must be  between 1 and 10" }
  ]
}
```

The exact text comes from Zod and may differ by invalid input.
