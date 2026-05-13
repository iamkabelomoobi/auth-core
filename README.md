<!--
auth-core
Minimal README focused on getting the project running locally with Prisma and Docker.
-->

# auth-core

Small NestJS service for authentication and user core functionality.

## What this README contains

- Project setup and prerequisites
- Database and Prisma setup (local development)
- Common `npm` scripts and test commands

## Prerequisites

- Node.js 18+ and npm (or pnpm/yarn)
- Docker & Docker Compose (for local database)

## Quick start (development)

1. Install dependencies

```bash
npm install
```

2. Create environment variables

Copy `.env.example` to `.env` (create one if not present) and set `DATABASE_URL` and any other secrets.

3. Start local Postgres (docker-compose)

```bash
docker-compose up -d
# waits for DB to be healthy; use logs to inspect if needed
```

4. Generate Prisma client and run migrations

```bash
npx prisma generate
npx prisma migrate dev --name init
```

5. Start the app (dev mode)

```bash
npm run start:dev
```

Open http://localhost:3000 (or the port configured in `src/main.ts`).

## Database / Prisma notes

- Schema file: `prisma/schema.prisma`
- To inspect the DB in a browser run:

```bash
npx prisma studio
```

- For production deploys, use `npx prisma migrate deploy` and ensure `DATABASE_URL` points to the production DB.

## Scripts

- `npm run start` — run in production mode
- `npm run start:dev` — run in watch/dev mode
- `npm run start:prod` — run compiled production build
- `npm run test` — unit tests
- `npm run test:e2e` — end-to-end tests
- `npm run test:cov` — test coverage

(See `package.json` for exact script definitions.)

## Docker Compose

This repo includes `docker-compose.yaml` to run a local Postgres instance used by Prisma. Typical commands:

```bash
docker-compose up -d
docker-compose down
```

## Running migrations for CI / production

Example CI step:

```bash
npm ci
npx prisma migrate deploy
npm run start
```

## Contributing

- Follow the existing project style.
- Run tests locally before opening PRs: `npm test` and `npm run test:e2e`.

## Troubleshooting

- If migrations fail, check `DATABASE_URL` and that Postgres is reachable.
- Use `docker-compose logs` and `npx prisma studio` to inspect DB state.
