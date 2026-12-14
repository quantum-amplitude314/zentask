import {screen} from '@testing-library/react';
import App from '../App';
import {fakeApi, reply} from '../test/api';
import {renderAt} from '../test/render';

jest.mock('../api/client', () => ({api: jest.requireActual('../test/api').fakeApi}));

const meeting = {
  key: 'ZEN00001',
  title: 'Meeting with the contributors',
  description: 'Agenda first.\nThen questions.',
  done: false,
};
const detailUrl = '/todos/ZEN00001';

beforeEach(() => {
  reply('GET /api/me', {status: 200, body: {username: 'anna'}});
  reply('GET /api/todos', {status: 200, body: [meeting]});
});

test('clicking a todo opens its detail in full', async () => {
  reply('GET /api/todos/{key}', {status: 200, body: meeting});
  const {user} = renderAt('/', <App />);

  await user.click(await screen.findByRole('link', {name: meeting.title}));

  expect(await screen.findByRole('heading', {level: 1, name: meeting.title})).toBeInTheDocument();
  expect(screen.getByText('ZEN00001')).toBeInTheDocument();
  expect(screen.getByText(/Agenda first\.\s+Then questions\./)).toBeInTheDocument();
  expect(fakeApi.GET).toHaveBeenCalledWith('/api/todos/{key}', {
    params: {path: {key: 'ZEN00001'}},
  });
});

test('a todo without a description says so', async () => {
  reply('GET /api/todos/{key}', {status: 200, body: {...meeting, description: ''}});
  renderAt(detailUrl, <App />);

  expect(await screen.findByText('No description.')).toBeInTheDocument();
});

test('the toggle marks the todo as completed', async () => {
  reply('GET /api/todos/{key}', {status: 200, body: meeting});
  reply('POST /api/todos/{key}/complete', {status: 200, body: {...meeting, done: true}});
  const {user} = renderAt(detailUrl, <App />);

  await user.click(await screen.findByRole('button', {name: 'Mark as completed'}));

  expect(await screen.findByRole('button', {name: 'Mark as incomplete'})).toBeInTheDocument();
});

test('delete returns to the list', async () => {
  reply('GET /api/todos/{key}', {status: 200, body: meeting});
  reply('DELETE /api/todos/{key}', {status: 204});
  const {user} = renderAt(detailUrl, <App />);

  await user.click(await screen.findByRole('button', {name: 'Delete'}));

  expect(await screen.findByRole('heading', {name: 'Hello anna!'})).toBeInTheDocument();
  expect(fakeApi.DELETE).toHaveBeenCalledWith('/api/todos/{key}', {
    params: {path: {key: 'ZEN00001'}},
  });
});

test('a failed load shows Retry, which loads again', async () => {
  reply('GET /api/todos/{key}', 'network error', {status: 200, body: meeting});
  const {user} = renderAt(detailUrl, <App />);

  await user.click(await screen.findByRole('button', {name: 'Retry'}));

  expect(await screen.findByRole('heading', {level: 1, name: meeting.title})).toBeInTheDocument();
});

test('a missing todo leads to the list', async () => {
  reply('GET /api/todos/{key}', {status: 404});
  renderAt(detailUrl, <App />);

  expect(await screen.findByRole('heading', {name: 'Hello anna!'})).toBeInTheDocument();
  expect(fakeApi.GET).toHaveBeenCalledWith('/api/todos/{key}', {
    params: {path: {key: 'ZEN00001'}},
  });
});

test('a failed action shows an error', async () => {
  reply('GET /api/todos/{key}', {status: 200, body: meeting});
  reply('DELETE /api/todos/{key}', 'network error');
  const {user} = renderAt(detailUrl, <App />);

  await user.click(await screen.findByRole('button', {name: 'Delete'}));

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Something went wrong. Please try again.'
  );
});

test('the back link returns to the list', async () => {
  reply('GET /api/todos/{key}', {status: 200, body: meeting});
  const {user} = renderAt(detailUrl, <App />);

  await user.click(await screen.findByRole('link', {name: 'Back'}));

  expect(await screen.findByRole('heading', {name: 'Hello anna!'})).toBeInTheDocument();
});
