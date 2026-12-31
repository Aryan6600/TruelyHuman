# TruelyHuman

**Live site:** [https://truely-human.vercel.app](https://truely-human.vercel.app)

[![TruelyHuman homepage preview](docs/preview.jpg)](https://truely-human.vercel.app)

TruelyHuman is a mostly vibe-coded Express/EJS/MongoDB learning project for uploading, publishing, and reading articles. It has a public article index and reader, plus an authenticated admin/writing area with a rich-text editor for creating articles. Recently requested/loaded pages are cached in Redis.

The project was mainly built to learn caching and request/load management. It uses a Redis-backed rate limiter to cap application traffic, but this is **not** a load balancer or a complete DDoS protection solution: a reverse proxy/load balancer would be needed to distribute traffic across multiple app instances, and production DDoS mitigation would require additional infrastructure and controls.

## Main features

- Browse published articles on the index page.
- Read full articles by slug.
- Log in as an author and open the protected article-writing page.
- Add rich-text article content and publish it to MongoDB.
- Cache the index and recently read reader pages in Redis for a short TTL.
- Apply Redis-backed rate limits to application routes.
- Use JWT access/refresh cookies and Redis refresh sessions for admin authentication.

## Project structure

```text
.
├── src/
│   ├── app.ts                 # Application entry point
│   ├── Routes/                # Express route modules
│   ├── Middlewares/           # Authentication and rate-limit middleware
│   └── DB/
│       ├── db.ts              # MongoDB/Mongoose connection
│       ├── redis.ts           # Redis client and connection
│       ├── seed.ts            # Seed data
│       └── Schema/            # Mongoose models
├── views/                     # EJS page templates
├── static/                    # Public static assets
├── benchmarks/                # Standalone Rust benchmark programs/results
├── dist/                      # Compiled JavaScript output
└── package.json
```

## How the application starts

`src/app.ts` is the entry point used by `npm run dev`. It:

1. Creates the Express application and configures JSON/URL-encoded request parsing and cookies.
2. Configures EJS views and the `/static` directory.
3. Applies the Redis-backed application rate limiter.
4. Mounts the route modules.
5. Connects to MongoDB and Redis, then starts listening on `PORT`.

MongoDB and Redis connections are attempted before the HTTP server starts. The compiled entry point is `dist/app.js`, produced by `npm run build`.

## Routes

- `/` (`src/Routes/Index.ts`) renders the article index. It checks Redis first and falls back to MongoDB.
- `/read/:slug` (`src/Routes/Reader.ts`) renders an article by slug, using the Redis reader cache when it contains a usable article body.
- `/login` (`src/Routes/Login.ts`) renders the login page and handles login. Successful login creates access and refresh JWT cookies and a Redis refresh session.
- `/logout` (`src/Routes/Logout.ts`) removes the refresh session from Redis and clears authentication cookies.
- `/write` (`src/Routes/Writer.ts`) is protected by `requireAuth`. It renders the rich-text writer and publishes new articles to MongoDB.

## Middleware

The two custom middleware modules are:

- `src/Middlewares/auth.ts`: `requireAuth` validates the short-lived access JWT. When it is missing or invalid, it validates the refresh JWT and Redis refresh session (falling back to an author lookup in MongoDB), creates a new access cookie, or redirects unauthorized users to login.
- `src/Middlewares/rateLimit.ts`: `apiRateLimiter` is an Express rate limiter backed by Redis. It limits application requests to 10 requests per 1-second window, keyed by authenticated user ID or anonymous IP. `/static` is mounted before the limiter and skipped for static assets.

## Database connections

### MongoDB

`src/DB/db.ts` uses Mongoose and `MONGO_CONN_STR` to connect to MongoDB. It caches the connection/promise on `globalThis` so repeated connection calls can reuse it.

The Mongoose schemas are under `src/DB/Schema/`:

- `ArticleSchema.ts` for articles.
- `AuthorSchema.ts` for authors.
- `TypesSchema.ts` for article categories/types.

Run `npm run seed` to load the project's seed data. It does not migrate or update an existing schema; use it as initial seed/setup data.

### Redis

`src/DB/redis.ts` creates a Node Redis TCP client using `REDIS_CONN_STRING`. `http://` and `https://` values are normalized to `redis://` and `rediss://`, respectively. Redis is also used for page caches, refresh sessions, and the rate-limit store.

## Running

Requirements:

- Node.js and npm
- MongoDB
- Redis reachable over TCP
- Rust (`rustc`) only if you want to compile/run the standalone benchmarks

Create a `.env` file in the project root with:

- `PORT`
- `MONGO_CONN_STR`
- `REDIS_CONN_STRING`
- `JWT_SECRET`
- `REFRESH_JWT_SECRET`

Redis connection strings should normally use `redis://` (or `rediss://` for TLS).

```bash
npm install
npm run seed
npm run dev
```

The development server is available at `http://localhost:<PORT>`, assuming MongoDB and Redis are running and the configured port is available.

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

## Benchmarks

The `benchmarks/` directory contains standalone Rust programs used as lightweight request/rate-limit experiments:

- `rust_load_test.rs` opens concurrent TCP connections and issues HTTP requests, reporting successes, elapsed time, throughput, and latency percentiles.
- `rate_limit_test.rs` sends a burst of requests to an application route and a static route to check the Redis-backed limiter and static-route exclusion.

They can be compiled and run with `rustc`, for example:

```bash
rustc benchmarks/rust_load_test.rs -o /tmp/rust_load_test
/tmp/rust_load_test localhost 3000 / 10 100

rustc benchmarks/rate_limit_test.rs -o /tmp/rate_limit_test
/tmp/rate_limit_test
```

Adjust the host/port and arguments to match the running server. `rust_load_test` expects host, port, path, concurrency, and total request count. `benchmarks/report.html` is a saved benchmark report.

These benchmarks are exploratory rather than a formal performance suite. Limitations include running on one machine, no warm-up or controlled isolation in every run, coarse millisecond timings, minimal HTTP/1.0 behavior, hard-coded assumptions in the rate-limit program, and no production-sized MongoDB/Redis/network setup. Results can also be strongly affected by caches, one-off machine load, the test client, and the Express/rate-limiter implementation. They should not be treated as capacity numbers or a reliable DDoS stress test.

## Future development

- Separate the server and frontend into distinct applications/services.
- Use Next.js for the frontend/content rendering to reduce work on the monolithic server and improve the user-facing architecture.
- Add an article-editing page. Currently articles can be created through the writer, but updating an existing article requires direct database access.
- Add stronger HTML sanitization for rich-text content.
- Add automated tests and repeatable, isolated benchmark tooling.
- Add a real reverse proxy/load-balancing layer and production-grade multi-instance deployment/DDoS controls if the application is deployed publicly.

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
