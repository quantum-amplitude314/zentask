# Architecture

## Stack

- Frontend: React 19, Vite and TypeScript, from the assignment's scaffold; Chakra UI v3 and React
  Router 7.
- Backend: PHP 8.5 and Symfony 8.2 on FrankenPHP, in Docker, based on
  [dunglas/symfony-docker](https://github.com/dunglas/symfony-docker).
- Database: PostgreSQL 19 with Doctrine ORM and Doctrine Migrations.
- API documentation: NelmioApiDocBundle (OpenAPI).
- Tests: Jest and Testing Library for the frontend, PHPUnit for the backend.

## Layout

```
src/           React frontend
  pages/       screens: they load data and handle requests
  components/  building blocks that take props only
  domain/      the task form's save rule, canSave
  layouts/     the visitor and logged-in page frames
  api/         generated API types, the client and the data hooks
  auth/        the current user's context
  theme/       the scaffold's design tokens turned into Chakra UI tokens
  i18n/        the English strings
  test/        the API stand-in and render helper for tests
public/        static files served as they are
api/           Symfony backend
compose.yaml   backend and database services
package.json   frontend dependencies and scripts, and scripts that run the backend tools in the
               container
```

## Request flow

- Vite proxies `/api` to the backend, so the browser sees one origin: no CORS, and the session
  cookie works as it is. The proxy keeps the browser's `Host` header, which the CSRF check
  compares with `Origin`.
- Errors are Problem Details JSON (RFC 9457). A validation error (422) lists the message for each
  field.

## Frontend

- On start, the app asks the API who is logged in (`GET /api/me`): login and register are for
  visitors, the rest for logged-in users.
- Screens: the list (`/`), a todo's detail (`/todos/:key`), and the task form for a new todo
  (`/todos/new`) and an edit (`/todos/:key/edit`). As in the prototype, an unknown URL or todo
  leads to the list.
- Building blocks such as `Card`, `FormField`, `RoundCheckbox`, `TodoItem` and `TaskForm` take
  props only.
- State stays in the screens; React context holds only the current user. A small hook loads a
  screen's data, and changes wait for the server's answer.
- The API types are generated from the OpenAPI schema, and openapi-fetch checks every call against
  them, so a changed API fails the type check.
- A failed load shows an error with a Retry button, a failed form an error above its submit button,
  and a 422 each message under its field. A rendering error shows a 500 page.

## Auth

- A session cookie (httpOnly, `SameSite=Lax`) carries the login; nothing goes to `localStorage`.
- CSRF protection needs no token: a state-changing request must come from the same origin.
  Symfony's stateless CSRF check reads `Sec-Fetch-Site`, else the `Origin` or `Referer` header.
- Passwords are 8 to 64 characters, as the OWASP Authentication Cheat Sheet recommends, and
  Symfony's `auto` hasher stores them.

## Todo keys

- The rules are in [Domain](domain.md). The user row stores the last number. A create locks that
  row (`SELECT … FOR UPDATE`), so concurrent creates for one user get consecutive numbers; a
  unique constraint on owner and number backs this.
- An update that loses a race with another write to the same todo answers 409 (optimistic
  locking).

## OpenAPI

- NelmioApiDocBundle generates the schema at `/api/doc.json` from the routes, the request and
  response DTOs and their validation constraints. The statuses are attributes on the controller
  actions.
- Every backend API test checks its response against the schema: the status must be listed and the
  body must match. The schema cannot drift from the API unnoticed.

## Tests

- Backend: HTTP requests through Symfony's test client against a real PostgreSQL database, each
  test rolled back. One test runs creates for one user in parallel processes and checks that the
  keys are consecutive.
- Frontend: written test-first. Testing Library renders the screens with a stand-in for the API
  client. The task form's unsaved-changes rule is a plain function, `canSave`, with its own table
  test.

## Dependencies

Composer installs only stable releases, blocks versions flagged as malware, and takes a new
release only after an 8-hour cooldown.
