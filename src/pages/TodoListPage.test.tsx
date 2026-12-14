import {screen, waitFor, within} from '@testing-library/react';
import App from '../App';
import {fakeApi, reply} from '../test/api';
import {renderAt} from '../test/render';

jest.mock('../api/client', () => ({api: jest.requireActual('../test/api').fakeApi}));

const meeting = {
  key: 'ZEN00001',
  title: 'Meeting with the contributors',
  description: 'Agenda first.',
  done: false,
};
const lunch = {key: 'ZEN00003', title: 'Lunch with Eddie', description: '', done: true};

const openQuickActions = async (user: ReturnType<typeof renderAt>['user'], title: string) =>
  user.click(await screen.findByRole('button', {name: `More actions for ${title}`}));

beforeEach(() => reply({'GET /api/me': {status: 200, body: {username: 'anna'}}}));

test('the list shows open and completed todos apart', async () => {
  reply({'GET /api/todos': {status: 200, body: [meeting, lunch]}});
  renderAt({path: '/', ui: <App />});

  const toDo = await screen.findByRole('region', {name: 'To-do'});
  expect(within(toDo).getByText(meeting.title)).toBeInTheDocument();
  expect(within(toDo).getByText('ZEN00001')).toBeInTheDocument();
  expect(within(toDo).getByText('Agenda first.')).toBeInTheDocument();
  const completed = screen.getByRole('region', {name: 'Completed'});
  expect(within(completed).getByText(lunch.title)).toBeInTheDocument();
});

test('no open todos shows the empty state', async () => {
  reply({'GET /api/todos': {status: 200, body: []}});
  renderAt({path: '/', ui: <App />});

  expect(await screen.findByText('You are amazing!')).toBeInTheDocument();
  expect(screen.getByText('There is no more task to do.')).toBeInTheDocument();
});

test('a failed load shows Retry, which loads again', async () => {
  reply({'GET /api/todos': ['network error', {status: 200, body: [meeting]}]});
  const {user} = renderAt({path: '/', ui: <App />});

  await user.click(await screen.findByRole('button', {name: 'Retry'}));

  expect(await screen.findByText(meeting.title)).toBeInTheDocument();
});

test('an ended session leads to the login page', async () => {
  reply({'GET /api/todos': {status: 401}});
  renderAt({path: '/', ui: <App />});

  expect(
    await screen.findByRole('heading', {name: 'It’s good to have you back!'})
  ).toBeInTheDocument();
});

test('quick actions complete a todo', async () => {
  reply({'GET /api/todos': {status: 200, body: [meeting]}});
  reply({'POST /api/todos/{key}/complete': {status: 200, body: {...meeting, done: true}}});
  const {user} = renderAt({path: '/', ui: <App />});

  await openQuickActions(user, meeting.title);
  await user.click(await screen.findByRole('menuitem', {name: 'Complete'}));

  const completed = await screen.findByRole('region', {name: 'Completed'});
  expect(within(completed).getByText(meeting.title)).toBeInTheDocument();
  expect(fakeApi.POST).toHaveBeenCalledWith('/api/todos/{key}/complete', {
    params: {path: {key: 'ZEN00001'}},
  });
});

test('quick actions delete a todo', async () => {
  reply({'GET /api/todos': {status: 200, body: [meeting]}});
  reply({'DELETE /api/todos/{key}': {status: 204}});
  const {user} = renderAt({path: '/', ui: <App />});

  await openQuickActions(user, meeting.title);
  await user.click(await screen.findByRole('menuitem', {name: 'Delete'}));

  await waitFor(() => expect(screen.queryByText(meeting.title)).not.toBeInTheDocument());
  expect(fakeApi.DELETE).toHaveBeenCalledWith('/api/todos/{key}', {
    params: {path: {key: 'ZEN00001'}},
  });
});

test('the checkbox marks a completed todo as incomplete', async () => {
  reply({'GET /api/todos': {status: 200, body: [lunch]}});
  reply({'POST /api/todos/{key}/incomplete': {status: 200, body: {...lunch, done: false}}});
  const {user} = renderAt({path: '/', ui: <App />});

  const checkbox = await screen.findByRole('checkbox', {name: lunch.title});
  expect(checkbox).toBeChecked();
  await user.click(checkbox);

  const toDo = await screen.findByRole('region', {name: 'To-do'});
  expect(within(toDo).getByRole('checkbox', {name: lunch.title})).not.toBeChecked();
});

test('a failed action shows an error', async () => {
  reply({'GET /api/todos': {status: 200, body: [meeting]}});
  reply({'POST /api/todos/{key}/complete': 'network error'});
  const {user} = renderAt({path: '/', ui: <App />});

  await openQuickActions(user, meeting.title);
  await user.click(await screen.findByRole('menuitem', {name: 'Complete'}));

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Something went wrong. Please try again.'
  );
});
