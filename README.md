# The Thinker

The Thinker is an Express/EJS/MongoDB application for publishing and reading text articles. It includes rich-text writing, author accounts, JWT/cookie authentication, Redis caching, and reader/index pages.

## Running

Requirements:

- Node.js
- MongoDB
- Redis, reached over TCP

Create `.env` values for:

- `PORT`
- `MONGO_CONN_STR`
- `REDIS_CONN_STRING`
- `JWT_SECRET`
- `REFRESH_JWT_SECRET`

Redis connection strings should use `redis://` (or `rediss://` for TLS). An `http://` or `https://` Redis value is normalized to the corresponding Redis protocol by the Redis client wrapper.

```bash
npm install
npm run seed
npm run dev
```

Build and run compiled output:

```bash
npm run build
npm start
```

Seeded author logins are:

- Maya: `maya` / `password123`
- Theo: `theo` / `password123`

## Application routes

- `/` — article index
- `/read/:slug` — article reader
- `/login` — login page and login POST
- `/logout` — logout POST
- `/write` — protected rich-text writer GET and POST

The `/write` route requires authentication. The middleware checks the access JWT locally. If it is missing or invalid, it verifies the refresh JWT, checks Redis's refresh session, optionally falls back to MongoDB, issues a new access cookie, or revokes the request and clears cookies.

## MongoDB schemas

### Article

`Articles` contains:

- `title`: required string
- `date`: date; defaults to `Date.now`
- `author`: required ObjectId reference to `Authors`
- `subtitle`: optional string
- `body`: required rich-text HTML string
- `slug`: optional string; used for reader URLs
- `article_type`: required ObjectId reference to `Types`

The writer stores the HTML produced by `contenteditable`. Reader rendering is intentionally unescaped (`<%- article.body %>`), so rich-text markup renders as HTML. No server-side HTML sanitization is currently applied.

### Author

`Authors` contains:

- `name`: required string
- `doj`: date; defaults to `Date.now`
- `profile_image`: optional string
- `bio`: required string
- `tags`: optional string array
- `username`: required unique string
- `email`: required unique string
- `password`: required string, hashed before author saves using bcrypt

### Article type

`Types` contains:

- `name`: required string
- `doj`: date; defaults to `Date.now`

## Authentication

Login accepts a username or email and password. On success:

- Access JWT lifetime: 5 minutes
- Refresh JWT lifetime: 10 days
- Refresh sessions are stored in Redis under `refresh:<refresh JWT id>` for 10 days
- Access and refresh tokens are stored in HTTP-only, `sameSite=lax` cookies

The access token is validated using JWT verification only and does not query Redis or MongoDB. If access validation fails or no access cookie exists, the refresh token is verified. A matching Redis refresh session is used when available; if Redis has no session, MongoDB verifies that the author exists and recreates a Redis session. Invalid or missing sessions clear authentication cookies.

Logout verifies the refresh cookie, deletes its Redis session, and clears both auth cookies.

## Redis caching

Redis uses the node `redis` TCP client.

### Page caches

- `pages:index:articles`: index article cards, with an `EX:300`/300-second (5-minute) TTL
- `pages:reader:<slug>`: complete reader article, with a 300-second TTL
- `writer:authors`: writer author choices, with a 300-second TTL
- `writer:types`: writer type choices, with a 300-second TTL

The index MongoDB projection excludes `body`, because index cards do not need it. It requests title, date, author, subtitle, slug, and article type only. This keeps index cache entries smaller.

Writer mutations invalidate the index and matching reader cache entry. Metadata caches can expire naturally and are reloaded after TTL.

### Refresh-session caches

Refresh sessions use `refresh:<jwt-id>` and expire after 10 days. Login writes this key; logout deletes it.

## Route rate limiting

The Express application applies a Redis-backed rate limiter to application routes. The limit is 10 requests per 1-second window per key. Authenticated requests are grouped by the access-JWT subject (`user:<id>`); unauthenticated requests are grouped by normalized IP address.

The `/static` route is mounted before the limiter and is excluded, so static assets are not counted against application-route limits.

The Rust test at `benchmarks/rate_limit_test.rs` issued 20 requests in a burst to `/login/` and 20 requests to `/static/README.txt`. The protected route returned 10 `200` responses and 10 `429` responses; static returned 20 `200` responses and no `429` responses.

## Cache and data edge cases

- A Redis value is used only when it is valid JSON and suitable for the request.
- The reader treats a cached entry as unusable when `body` is missing, not a string, or empty. It then reloads the complete MongoDB document.
- If MongoDB contains the article, the complete reader document replaces/creates the reader cache entry.
- If MongoDB does not contain the slug, stale/partial reader cache is deleted and the reader renders a 404.
- An index card can remain cached after MongoDB data changes or deletion. A user following its slug will enter reader fallback logic and receive MongoDB’s current result or a 404; the reader does not rely on the index cache as source of truth.
- Redis outages are handled according to the client/error handling in `src/DB/redis.ts`; Redis-dependent operations should not be assumed to succeed.
- Refresh fallback checks Redis first and MongoDB only when Redis has no session.
- Invalid refresh JWTs or MongoDB-author fallback failures revoke auth and clear cookies.

## Security note

Rich-text HTML is currently accepted and rendered without server-side sanitization. Add a server-side HTML allowlist/sanitizer before accepting untrusted content or exposing the writer publicly.
