import {screen} from '@testing-library/react';
import App from './App';
import {fakeApi, reply} from './test/api';
import {renderAt} from './test/render';

jest.mock('./api/client', () => ({api: jest.requireActual('./test/api').fakeApi}));

const anna = {username: 'anna'};
const loginHeading = {name: 'It’s good to have you back!'};
const listHeading = {name: 'Hello anna!'};

beforeEach(() => reply({'GET /api/todos': {status: 200, body: []}}));

test('a visitor without a session lands on the login page', async () => {
  reply({'GET /api/me': {status: 401}});
  renderAt({path: '/', ui: <App />});

  expect(await screen.findByRole('heading', loginHeading)).toBeInTheDocument();
});

test('a logged-in user lands on the todo list', async () => {
  reply({'GET /api/me': {status: 200, body: anna}});
  renderAt({path: '/', ui: <App />});

  expect(await screen.findByRole('heading', listHeading)).toBeInTheDocument();
});

test('a logged-in user is sent from the login page to the list', async () => {
  reply({'GET /api/me': {status: 200, body: anna}});
  renderAt({path: '/login', ui: <App />});

  expect(await screen.findByRole('heading', listHeading)).toBeInTheDocument();
});

test('an unknown URL leads to the list', async () => {
  reply({'GET /api/me': {status: 200, body: anna}});
  renderAt({path: '/no-such-page', ui: <App />});

  expect(await screen.findByRole('heading', listHeading)).toBeInTheDocument();
});

test('a failed session check shows an error with Retry', async () => {
  reply({'GET /api/me': ['network error', {status: 200, body: anna}]});
  const {user} = renderAt({path: '/', ui: <App />});

  await user.click(await screen.findByRole('button', {name: 'Retry'}));

  expect(await screen.findByRole('heading', listHeading)).toBeInTheDocument();
});

test('the user menu logs out', async () => {
  reply({'GET /api/me': {status: 200, body: anna}});
  reply({'POST /api/logout': {status: 204}});
  const {user} = renderAt({path: '/', ui: <App />});

  await user.click(await screen.findByRole('button', {name: /anna/}));
  await user.click(await screen.findByRole('menuitem', {name: 'Log out'}));

  expect(await screen.findByRole('heading', loginHeading)).toBeInTheDocument();
  expect(fakeApi.POST).toHaveBeenCalledWith('/api/logout');
});
