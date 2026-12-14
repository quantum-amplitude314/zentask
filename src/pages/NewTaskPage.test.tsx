import {screen} from '@testing-library/react';
import App from '../App';
import {fakeApi, reply} from '../test/api';
import {renderAt} from '../test/render';

jest.mock('../api/client', () => ({api: jest.requireActual('../test/api').fakeApi}));

const created = {key: 'ZEN00001', title: 'Buy milk', description: 'Two litres.', done: false};

beforeEach(() => {
  reply({'GET /api/me': {status: 200, body: {username: 'anna'}}});
  reply({'GET /api/todos': {status: 200, body: []}});
});

test('Create task stays disabled until the task has a name', async () => {
  const {user} = renderAt({path: '/', ui: <App />});

  await user.click(await screen.findByRole('link', {name: 'Add task'}));

  expect(await screen.findByRole('heading', {name: 'New task'})).toBeInTheDocument();
  const create = screen.getByRole('button', {name: 'Create task'});
  expect(create).toBeDisabled();
  await user.type(screen.getByRole('textbox', {name: 'Task name'}), '  ');
  expect(create).toBeDisabled();
  await user.type(screen.getByRole('textbox', {name: 'Task name'}), 'Buy milk');
  expect(create).toBeEnabled();
});

test('creating a task returns to the list', async () => {
  reply({'POST /api/todos': {status: 201, body: created}});
  const {user} = renderAt({path: '/todos/new', ui: <App />});

  await user.type(await screen.findByRole('textbox', {name: 'Task name'}), ' Buy milk ');
  await user.type(screen.getByRole('textbox', {name: 'Description (Optional)'}), 'Two litres.');
  reply({'GET /api/todos': {status: 200, body: [created]}});
  await user.click(screen.getByRole('button', {name: 'Create task'}));

  expect(await screen.findByRole('link', {name: 'Buy milk'})).toBeInTheDocument();
  expect(fakeApi.POST).toHaveBeenCalledWith('/api/todos', {
    body: {title: 'Buy milk', description: 'Two litres.'},
  });
});

test('a rejected field shows its message under the field', async () => {
  reply({
    'POST /api/todos': {
      status: 422,
      body: {violations: [{propertyPath: 'title', title: 'This value is too long.'}]},
    },
  });
  const {user} = renderAt({path: '/todos/new', ui: <App />});

  await user.type(await screen.findByRole('textbox', {name: 'Task name'}), 'Buy milk');
  await user.click(screen.getByRole('button', {name: 'Create task'}));

  expect(await screen.findByRole('textbox', {name: 'Task name'})).toHaveAccessibleDescription(
    'This value is too long.'
  );
});

test('a failed create shows an error and keeps the values', async () => {
  reply({'POST /api/todos': 'network error'});
  const {user} = renderAt({path: '/todos/new', ui: <App />});

  await user.type(await screen.findByRole('textbox', {name: 'Task name'}), 'Buy milk');
  await user.click(screen.getByRole('button', {name: 'Create task'}));

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Something went wrong. Please try again.'
  );
  expect(screen.getByRole('textbox', {name: 'Task name'})).toHaveValue('Buy milk');
});
