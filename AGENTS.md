# AGENTS.md

## Backend development

Use red–green–refactor TDD:

1. Write tests for the agreed behavior and confirm they fail for the intended reasons.
2. Implement the behavior and make the tests pass.
3. Refactor while keeping them passing.

TDD is for behavior; a setup step (Docker, packages, configuration) is checked with a passing test,
not with a red run. TDD steps are internal checkpoints, not separate conversation turns or commits.

`api/AGENTS.md` comes with Symfony 8.2 and applies to the backend, except that commands run
through the root scripts, not the Symfony CLI.

## Frontend development

Test-first as well: Testing Library renders the screens against a stand-in for the API client
(`src/test/api.ts`).

## Docs

- [README](README.md): requirements, running the app and its checks
- [Architecture](docs/architecture.md): stack, layout, request flow, frontend, auth, keys, tests
- [Domain](docs/domain.md): business rules for accounts, todos and keys

When a change makes a doc wrong, update it in the same change.
