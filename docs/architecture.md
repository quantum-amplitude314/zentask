# Architecture

## Stack

- Frontend: React 19, Vite and TypeScript, from the assignment's scaffold; Chakra UI v3 and React
  Router 7.
- Backend: PHP 8.5 and Symfony 8.2 on FrankenPHP, in Docker.
- Database: PostgreSQL 19 with Doctrine ORM and Doctrine Migrations.
- API documentation: NelmioApiDocBundle (OpenAPI).
- Tests: Jest for the frontend, PHPUnit for the backend.

## Layout

```
src/           React frontend
public/        static files served as they are
api/           Symfony backend
compose.yaml   backend and database services
package.json   frontend dependencies and scripts, and scripts that run the backend tools in the
               container
```

## Running the frontend

- `npm start` runs Vite's dev server on http://localhost:5173. It proxies `/api` to the backend, so
  the browser sees one origin: no CORS, and the session cookie works as it is.
- The proxy passes the browser's `Host` header on, which the CSRF check compares with `Origin`.
- `src/theme/system.ts` turns the scaffold's design tokens into Chakra UI tokens.
- On start, the app asks the API who is logged in (`GET /api/me`): the login and register pages
  are for visitors, the rest for logged-in users. State stays in the screens; React context holds
  only the current user.
- A failed load shows an error with a Retry button, and a failed form an error above its submit
  button; a validation error (422) shows each message under its field. A rendering error shows a
  500 page.
- Frontend tests render screens with Testing Library, with a stand-in for the API client.

## Running the backend

- `api/` starts from [dunglas/symfony-docker](https://github.com/dunglas/symfony-docker),
  development stages only.
- `docker compose up` builds the `php` image and starts it with the `database` service. On start,
  the container installs missing PHP dependencies, waits for the database and runs pending
  migrations.
- The source in `api/` is mounted into the container. FrankenPHP runs Symfony in worker mode and
  restarts the workers when a file changes.
- The API serves plain HTTP on port 8000.
- PHP and Composer run only in the container. The root `package.json` scripts wrap them:
  `api:composer`, `api:console` and `api:test`.

## Auth

- A session cookie (httpOnly, `SameSite=Lax`) carries the login; nothing goes to `localStorage`.
- CSRF protection needs no token: a state-changing request must come from the same origin.
  Symfony's stateless CSRF check reads `Sec-Fetch-Site`, else the `Origin` or `Referer` header.
- Passwords are 8 to 64 characters, as the OWASP Authentication Cheat Sheet recommends, and
  Symfony's `auto` hasher stores them.

## Todos

- Each todo has a key such as `ZEN00001`. The prefix and the digit count are parameters in
  `api/config/services.yaml`.
- Keys are per user, sequential, unique and never reused. The user row stores the last number. A
  create locks that row (`SELECT … FOR UPDATE`), so concurrent creates for one user get
  consecutive numbers. A unique constraint on owner and number backs this.
- The digit count caps the todos a user can create: 99,999 with 5 digits. The next create answers 409.
- Another user's todo answers 404, the same as a missing one.

## OpenAPI

- NelmioApiDocBundle generates the schema at `/api/doc.json` from the routes, the request and
  response DTOs and their validation constraints.
- The statuses of each endpoint are attributes on the controller actions. The error responses they
  share and the session cookie as the auth method are in `api/config/packages/nelmio_api_doc.yaml`.
- The frontend's types are generated from the schema (`src/api/schema.ts`, openapi-typescript),
  and openapi-fetch checks every call against them, so a changed API fails the frontend's type
  check.

## Tests

- Most tests send HTTP requests through Symfony's test client against a real PostgreSQL database,
  `app_test` on the same server. `npm run api:test` creates and migrates it when needed.
- Each test runs in a transaction that is rolled back afterwards (DAMA DoctrineTestBundle).
- Every API test checks its response against the OpenAPI schema: the status must be listed and the
  body must match the schema. The schema cannot drift from the API unnoticed.
- One test runs creates for one user in parallel processes and checks that the numbers are
  consecutive. It commits its data and removes it at the end.

## Dependencies

Composer installs only stable releases, blocks versions flagged as malware, and takes a new
release only after an 8-hour cooldown.
