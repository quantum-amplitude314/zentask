# Architecture

## Stack

- Backend: PHP 8.5 and Symfony 8.2 on FrankenPHP, in Docker.
- Database: PostgreSQL 19 with Doctrine ORM and Doctrine Migrations.
- Tests: PHPUnit. Each test runs in a transaction that is rolled back afterwards (DAMA
  DoctrineTestBundle).

## Layout

```
api/           Symfony backend
compose.yaml   backend and database services
package.json   scripts that run the backend tools in the container
```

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
- Tests use a separate `app_test` database on the same server. `npm run api:test` creates and
  migrates it when needed.

## Auth

- A session cookie (httpOnly, `SameSite=Lax`) carries the login; nothing goes to `localStorage`.
- CSRF protection needs no token: a state-changing request must come from the same origin. Symfony's
  stateless CSRF check reads `Sec-Fetch-Site`, else the `Origin` or `Referer` header.
- Passwords are 8 to 64 characters, as the OWASP Authentication Cheat Sheet recommends, and Symfony's
  `auto` hasher stores them.

## Todos

- Each todo has a key such as `ZEN00001`. The prefix and the digit count are parameters in
  `api/config/services.yaml`.
- Keys are per user, sequential, unique and never reused. The user row stores the last number. A
  create locks that row (`SELECT … FOR UPDATE`), so concurrent creates for one user get
  consecutive numbers. A unique constraint on owner and number backs this.
- The digit count caps the todos a user can create: 99,999 with 5 digits. The next create answers
  409.
- Another user's todo answers 404, the same as a missing one.
- A test runs creates for one user in parallel processes and checks the numbers.

## Dependencies

Composer installs only stable releases, blocks versions flagged as malware, and takes a new
release only after an 8-hour cooldown.
