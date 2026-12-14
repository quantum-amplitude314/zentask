import {screen} from '@testing-library/react';
import App from '../App';
import {fakeApi, reply} from '../test/api';
import {renderAt} from '../test/render';

jest.mock('../api/client', () => ({api: jest.requireActual('../test/api').fakeApi}));

const usernameInput = () => screen.findByRole('textbox', {name: /Username/});
const passwordInput = () => screen.getByLabelText(/Password/, {selector: 'input'});
const registerButton = () => screen.getByRole('button', {name: 'Register'});

beforeEach(() => {
  reply({'GET /api/me': {status: 401}});
  reply({'GET /api/todos': {status: 200, body: []}});
});

test('registering opens the list', async () => {
  reply({'POST /api/register': {status: 201, body: {username: 'anna'}}});
  const {user} = renderAt({path: '/register', ui: <App />});

  await user.type(await usernameInput(), 'anna');
  await user.type(passwordInput(), 'correct horse');
  await user.click(registerButton());

  expect(await screen.findByRole('heading', {name: 'Hello anna!'})).toBeInTheDocument();
  expect(fakeApi.POST).toHaveBeenCalledWith('/api/register', {
    body: {username: 'anna', password: 'correct horse'},
  });
});

test('the server’s messages show under their fields', async () => {
  reply({
    'POST /api/register': {
      status: 422,
      body: {
        violations: [
          {propertyPath: 'username', title: 'This value is already used.'},
          {propertyPath: 'password', title: 'This value is too short.'},
        ],
      },
    },
  });
  const {user} = renderAt({path: '/register', ui: <App />});

  await user.type(await usernameInput(), 'anna');
  await user.type(passwordInput(), 'short');
  await user.click(registerButton());

  expect(await usernameInput()).toHaveAccessibleDescription('This value is already used.');
  expect(passwordInput()).toHaveAccessibleDescription('This value is too short.');
});
