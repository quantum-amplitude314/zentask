# Domain

## Accounts

- A user registers with a username and password, then logs in and out. Usernames are unique.
- No email: no verification, no password reset.

## Todos

- A todo belongs to one user and has a key, a title, an optional description and a done flag.
- Full CRUD; complete and incomplete set the done flag.
- The task form saves only when the title is not blank and the values differ from the saved ones.
  Spaces around a value are trimmed, so they are not a change.
- A user only ever sees or touches their own todos. Another user's todo answers 404, the same as a
  missing one.

## Keys

- Prefix and digit count are backend config (`app.todo_key.*` in `api/config/services.yaml`):
  `ZEN` and 5 give `ZEN00001`.
- Per user: every user starts at `00001`.
- Sequential, unique per user and never reused: deleting a todo does not free its number.
- The digit count caps the todos a user can create: 99,999 with 5 digits. The next create answers
  409; more digits raise the cap.
- The key is formed from the prefix and digit count when read, so changing either one changes
  every key.
