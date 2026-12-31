# Contributing Guidelines

Thank you for considering contributing to TruelyHuman! We welcome help from everyone, whether you're fixing a typo, reporting a bug, or building a new feature. Please read through these guidelines before getting started.

---

## Code of Conduct

We are committed to maintaining a welcoming, supportive environment for all contributors. Please read and follow our [Code of Conduct](CODE_OF_CONDUCT.md).

- Be **respectful, courteous, and constructive** in all interactions.
- **Work together, not against each other** — we are all here to improve the project.
- Anyone who violates this code of conduct **may be banned without prior notice**.

For security vulnerabilities, do **not** open a public issue. Follow the reporting instructions in [SECURITY.md](SECURITY.md).

---

## Getting Started

### Prerequisites

Make sure the following tools and services are available on your machine:

- **Node.js** `>= 20.19.0` (required by `mongoose@9.x`; **Node.js 22 LTS** is recommended)
- **npm** (bundled with Node.js)
- **MongoDB** (local instance or a MongoDB Atlas cluster)
- **Redis** (reachable over TCP)
- **Git**

*(Optional)* **Rust (`rustc`)** is only required if you want to compile and run the standalone benchmark programs in `benchmarks/`.

### Local Development Setup

1. **Fork** the repository on GitHub: `https://github.com/Aryan6600/TruelyHuman`.
2. **Clone** your fork locally:

   ```bash
   git clone https://github.com/<your-username>/TruelyHuman.git
   cd TruelyHuman
   ```

3. **Add the upstream remote** so you can keep your fork in sync:

   ```bash
   git remote add upstream https://github.com/Aryan6600/TruelyHuman.git
   ```

### Installation Instructions

Install dependencies with npm:

```bash
npm install
```

> **Note:** `package-lock.json` is currently listed in `.gitignore`, so contributors and CI install dependencies with `npm install` rather than `npm ci`.

### Environment Configuration

Copy the example environment file and replace the placeholder values with your own local settings:

```bash
cp .env.example .env
```

Required environment variables (verified against `src/`):

| Variable | Description |
| --- | --- |
| `PORT` | Port number the Express server listens on (e.g., `3000`). |
| `MONGO_CONN_STR` | MongoDB connection URI (local or Atlas). |
| `REDIS_CONN_STRING` | Redis TCP connection URI (`redis://` or `rediss://`; `http://`/`https://` are normalized automatically). |
| `JWT_SECRET` | Secret used to sign and verify access JWTs. |
| `REFRESH_JWT_SECRET` | Separate secret used to sign and verify refresh JWTs. |

Generate strong random values for the JWT secrets:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Never commit `.env` or any real credentials to Git.

### How to Run the Application

Ensure MongoDB and Redis are running before starting the server.

1. *(Optional)* Seed sample data into MongoDB:

   ```bash
   npm run seed
   ```

   This runs `tsx src/DB/seed.ts`. Check `src/DB/seed.ts` for the seeded author details.

2. Start the development server with auto-reload:

   ```bash
   npm run dev
   ```

   This runs `tsx watch src/app.ts` and serves the app at `http://localhost:<PORT>`.

3. Run the compiled production build:

   ```bash
   npm start
   ```

   This runs `node dist/app.js` and requires running `npm run build` first.

### How to Build the Application

Compile TypeScript source files (`src/`) into JavaScript output (`dist/`):

```bash
npm run build
```

This runs `tsc` using the strict configuration in `tsconfig.json`. Fix any compiler errors before opening a pull request.

#### Summary of `package.json` Scripts

| Command | Underlying Script | Purpose |
| --- | --- | --- |
| `npm run dev` | `tsx watch src/app.ts` | Start the development server with file watching. |
| `npm run build` | `tsc` | Compile TypeScript into `dist/`. |
| `npm start` | `node dist/app.js` | Run the compiled server. |
| `npm run seed` | `tsx src/DB/seed.ts` | Seed initial sample data into MongoDB. |

### First-Time Contributors

If this is your first time contributing to the project (or to open source), we recommend starting with issues labeled [good first issue](https://github.com/Aryan6600/TruelyHuman/issues?q=is%3Aissue+state%3Aopen+label%3A%22good+first+issue%22). These are well-scoped tasks designed to help you get familiar with the codebase and our workflow.

---

## How Contribution Works

1. **Check existing issues first** to see if there is something you'd like to work on.
2. If you found a bug or have a new feature idea, **create a new issue** using the appropriate template in [`.github/ISSUE_TEMPLATE/`](.github/ISSUE_TEMPLATE/):
   - [Bug Report](.github/ISSUE_TEMPLATE/bug_report.md)
   - [Feature Request](.github/ISSUE_TEMPLATE/feature_request.md)
3. Comment to describe your plan and ask to be assigned to the issue. You may use the [Assignment Template](templates/ASSIGNMENT.md).
4. Wait for it to be assigned; if asked any questions, respond to them.
5. Complete the work on a new branch and test it locally.
6. Open a PR using the [Pull Request Template](.github/PULL_REQUEST_TEMPLATE.md).
7. Respond to review comments.

---

## Before You Start

### Respect Other Contributors' Work and Time

- **Only work on an issue that no one else is currently working on.**
- Before asking for an issue, check if someone is already assigned to it:
  - **If no one is assigned:** You may ask to be assigned right away.
  - **If someone is assigned:** Give them time to complete their work. You may only ask to be reassigned if they **haven't opened a PR within 48 hours** of being assigned.

---

## Fork and Branch Workflow

1. Sync your local `main` branch with `upstream/main`:

   ```bash
   git fetch upstream
   git checkout main
   git merge upstream/main
   ```

2. Create a new branch for your issue (do not commit directly to `main`):

   ```bash
   git checkout -b <type>/<short-description>
   ```

3. Make your changes and commit them with clear, descriptive messages:

   ```bash
   git status
   git add <files>
   git commit -m "<type>: concise description of the change"
   ```

4. Push the branch to your fork:

   ```bash
   git push -u origin <type>/<short-description>
   ```

5. Open a pull request against `Aryan6600/TruelyHuman`'s `main` branch and fill out `.github/PULL_REQUEST_TEMPLATE.md`.

### Branch Naming Conventions

Use a short, lowercase prefix followed by a hyphenated description:

| Prefix | Use For | Example |
| --- | --- | --- |
| `feat/` | New features or enhancements | `feat/editor-route` |
| `fix/` | Bug fixes | `fix/reader-cache-miss` |
| `docs/` | Documentation updates | `docs/update-setup-guide` |
| `chore/` | Maintenance, config, or repo tooling | `chore/setup-for-contribution` |
| `refactor/` | Code restructuring without behavior changes | `refactor/auth-helpers` |

---

## Creating a Pull Request

- Use the [Pull Request Template](.github/PULL_REQUEST_TEMPLATE.md) and fill in the details so reviewers have full context.
- The pull request should not change files outside the scope of the issue it is trying to solve; if it does, it may be rejected.
- Create a PR within **48 hours** of being assigned to the issue, otherwise it may be reassigned to someone else.
- Mark the PR as a **draft** if you are still working on it.

---

## Code Contribution Guidelines

- **Follow repository conventions:** Check `templates/CONVENTIONS.md` and match the existing coding style across `src/` and `views/`.
- **Keep changes minimal and focused:** Reuse existing helpers and middleware (`src/DB/db.ts`, `src/DB/redis.ts`, `src/Middlewares/auth.ts`, `src/Middlewares/rateLimit.ts`) rather than duplicating logic.
- **TypeScript & ESM:** `tsconfig.json` uses `"strict": true` and `"module": "nodenext"`. Keep relative TypeScript imports ending with `.js`.
- **Commit style:** Match the existing history using concise prefixes such as `feat:`, `fix:`, `docs:`, `chore:`, or `refactor:`.
- **Protect secrets:** Never commit `.env`, API keys, tokens, or personal credentials.
- **Update docs when needed:** If you add environment variables, scripts, or routes, update `.env.example`, `README.md`, or `CONTRIBUTING.md` accordingly.

---

## Testing Requirements

There is currently **no automated test suite or linter** configured in `package.json`. Before submitting a pull request:

1. Run `npm run build` and verify that TypeScript compiles with no errors. This is the same check enforced by GitHub Actions CI (`.github/workflows/ci.yml`).
2. Manually test the affected routes and flows with MongoDB and Redis running (for example: `/`, `/read/:slug`, `/login`, `/logout`, `/write`, `/editor`).
3. Verify edge cases relevant to your change (such as missing/stale Redis cache entries or unauthenticated access).
4. In your PR description, list the exact steps you tested and honestly call out anything that was not tested.

*(Optional)* If you modify rate limiting or request handling, you can also explore the standalone Rust programs in `benchmarks/` (see `README.md` for compile/run commands).

---

## Choosing Work

### Good First Issues

- If you are new to open source, issues tagged as `good first issue` are the best place to get started.
- Only work on issues that are not assigned to anyone.
- If there is already an open PR, pick a different issue.

For other issues, browse [unassigned issues sorted by recently updated](https://github.com/Aryan6600/TruelyHuman/issues?q=is%3Aissue+state%3Aopen+sort%3Aupdated-desc) to get started.

---

## Need Help?

Communication is key! If you have created an issue or opened a Pull Request and get stuck or need guidance, don't hesitate to communicate with other members and ask for help in the comments.
