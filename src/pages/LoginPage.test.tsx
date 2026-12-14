import {screen} from '@testing-library/react';
import App from '../App';
import {fakeApi, reply} from '../test/api';
import {renderAt} from '../test/render';

jest.mock('../api/client', () => ({api: jest.requireActual('../test/api').fakeApi}));

const usernameInput = () => screen.findByRole('textbox', {name: /Username/});
const passwordInput = () => screen.getByLabelText(/Password/, {selector: 'input'});
const logInButton = () => screen.getByRole('button', {name: 'Log in'});

beforeEach(() => {
  reply({'GET /api/me': {status: 401}});
  reply({'GET /api/todos': {status: 200, body: []}});
});

test('logging in opens the list', async () => {
  reply({'POST /api/login': {status: 200, body: {username: 'anna'}}});
  const {user} = renderAt({path: '/login', ui: <App />});

  await user.type(await usernameInput(), 'anna');
  await user.type(passwordInput(), 'correct horse');
  await user.click(logInButton());

  expect(await screen.findByRole('heading', {name: 'Hello anna!'})).toBeInTheDocument();
  expect(fakeApi.POST).toHaveBeenCalledWith('/api/login', {
    body: {username: 'anna', password: 'correct horse'},
  });
});

test('wrong credentials show an error', async () => {
  reply({'POST /api/login': {status: 401, body: {error: 'Invalid credentials.'}}});
  const {user} = renderAt({path: '/login', ui: <App />});

  await user.type(await usernameInput(), 'anna');
  await user.type(passwordInput(), 'wrong password');
  await user.click(logInButton());

  expect(await screen.findByRole('alert')).toHaveTextContent('Wrong username or password.');
});

test('empty fields are mandatory and send nothing', async () => {
  const {user} = renderAt({path: '/login', ui: <App />});

  await user.click(await screen.findByRole('button', {name: 'Log in'}));

  expect(await usernameInput()).toHaveAccessibleDescription('The field is mandatory');
  expect(passwordInput()).toHaveAccessibleDescription('The field is mandatory');
  expect(fakeApi.POST).not.toHaveBeenCalled();
});

test('a failed request shows an error', async () => {
  reply({'POST /api/login': 'network error'});
  const {user} = renderAt({path: '/login', ui: <App />});

  await user.type(await usernameInput(), 'anna');
  await user.type(passwordInput(), 'correct horse');
  await user.click(logInButton());

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Something went wrong. Please try again.'
  );
});
