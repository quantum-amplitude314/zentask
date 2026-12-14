# Zentask

A todo app with a Symfony API and a React frontend.

## Requirements

- Docker with Compose
- Node.js with npm, for the scripts in `package.json`

## Backend

```sh
docker compose up
```

This starts the API on http://localhost:8000 and the PostgreSQL database. The first start installs
the PHP dependencies.

The OpenAPI schema is at http://localhost:8000/api/doc.json. The backend tests check every
response against it.

With the containers running:

```sh
npm run api:test
```

runs the backend tests. `npm run api:console -- <command>` and `npm run api:composer -- <command>`
run the Symfony console and Composer in the container.

## Documentation

- [Architecture](docs/architecture.md)
