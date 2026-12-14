# Zentask

A todo app with a Symfony API and a React frontend.

## Requirements

- Docker with Compose
- Node.js 22 or later with npm

## Backend

```sh
docker compose up
```

This starts the API on http://localhost:8000 and the PostgreSQL database. On start, the container
installs missing PHP dependencies and runs pending migrations.

The OpenAPI schema is at http://localhost:8000/api/doc.json. The backend tests check every
response against it.

With the containers running:

```sh
npm run api:test
```

runs the backend tests. `npm run api:console -- <command>` and `npm run api:composer -- <command>`
run the Symfony console and Composer in the container.

## Frontend

With the backend running:

```sh
npm install
npm start
```

This serves the app on http://localhost:5173 and proxies `/api` to the backend. There are no
seeded users: register one to start.
`npm run api:types` regenerates the API types in `src/api/schema.ts` from the running backend.

`npm test`, `npm run typecheck`, `npm run lint`, `npm run format:check` and `npm run build` run
the frontend checks.

## Documentation

- [Architecture](docs/architecture.md)
- [Domain](docs/domain.md)
