# Online Shop

A simple online shop: a backend (NestJS + Prisma + PostgreSQL) in `online-shop/`
and a website (React + Vite) in `frontend/`.

## What you need

- Docker (Docker Desktop must be running)
- Node.js 24 or newer and pnpm 10 or newer (for the website and for working on the code)

## Start the shop

1. Start the database and the backend (inside the `online-shop` folder):

```bash
cd online-shop
cp .env.example .env
docker compose up -d --build
docker compose exec api pnpm exec prisma db seed
```

`docker compose` starts two containers: the database and the backend.
The backend creates the tables itself when it starts. The last command fills them with test products and users.

2. Start the website (in a second terminal, inside the `frontend` folder):

```bash
cd frontend
pnpm install
pnpm dev
```

3. Open:

- Website: http://localhost:5173
- Backend: http://localhost:3000/products
- Health check: http://localhost:3000/health (answers `{"status":"ok"}` when the database works)
- Order counters: http://localhost:3000/metrics

Example requests are in `online-shop/src/HTTP/`.

## Work on the backend code

`pnpm start:dev` restarts the backend on every save. It uses port 3000 too, so stop the Docker backend first:

```bash
cd online-shop
docker compose stop api
pnpm install
pnpm exec prisma generate
pnpm start:dev
```

## How to check

Inside `online-shop`:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm build
```

`pnpm test:e2e` needs the database running and filled (step 1).
CI runs the same checks on every pull request to main.

## More

- `docs/release-and-rollback.md`: how we release, go back to an old version and change the database
- `docs/order-slo.md`: how we notice when orders stop working (SLO, alert, runbook)
