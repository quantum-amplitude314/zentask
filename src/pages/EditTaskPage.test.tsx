import {screen} from '@testing-library/react';
import App from '../App';
import {fakeApi, reply} from '../test/api';
import {renderAt} from '../test/render';

jest.mock('../api/client', () => ({api: jest.requireActual('../test/api').fakeApi}));

const lunch = {key: 'ZEN00003', title: 'Lunch with Eddie', description: 'At noon.', done: false};
const editUrl = '/todos/ZEN00003/edit';

beforeEach(() => {
  reply({'GET /api/me': {status: 200, body: {username: 'anna'}}});
  reply({'GET /api/todos': {status: 200, body: [lunch]}});
  reply({'GET /api/todos/{key}': {status: 200, body: lunch}});
});

const fields = () => ({
  name: screen.getByRole('textbox', {name: 'Task name'}),
  description: screen.getByRole('textbox', {name: 'Description (Optional)'}),
  save: screen.getByRole('button', {name: 'Save changes'}),
});

test('Edit on the detail opens the form with the saved values', async () => {
  const {user} = renderAt({path: '/todos/ZEN00003', ui: <App />});

  await user.click(await screen.findByRole('link', {name: 'Edit'}));

  expect(await screen.findByRole('heading', {level: 1, name: lunch.title})).toBeInTheDocument();
  expect(screen.getByText('ZEN00003')).toBeInTheDocument();
  expect(fields().name).toHaveValue(lunch.title);
  expect(fields().description).toHaveValue(lunch.description);
});

test('Save stays disabled until a change, and again once the change is reverted', async () => {
  const {user} = renderAt({path: editUrl, ui: <App />});
  await screen.findByRole('textbox', {name: 'Task name'});
  const {description, save} = fields();
  expect(save).toBeDisabled();

  await user.type(description, ' Bring cash.');
  expect(save).toBeEnabled();

  await user.clear(description);
  await user.type(description, lunch.description);
  expect(save).toBeDisabled();
});

test('Discard restores the saved values', async () => {
  const {user} = renderAt({path: editUrl, ui: <App />});
  await screen.findByRole('textbox', {name: 'Task name'});
  const {name, save} = fields();

  await user.clear(name);
  await user.type(name, 'Dinner with Eddie');
  await user.click(screen.getByRole('button', {name: 'Discard changes'}));

  expect(name).toHaveValue(lunch.title);
  expect(save).toBeDisabled();
});

test('saving returns to the list', async () => {
  const renamed = {...lunch, title: 'Dinner with Eddie'};
  reply({'PUT /api/todos/{key}': {status: 200, body: renamed}});
  const {user} = renderAt({path: editUrl, ui: <App />});
  await screen.findByRole('textbox', {name: 'Task name'});
  const {name, save} = fields();

  await user.clear(name);
  await user.type(name, 'Dinner with Eddie ');
  reply({'GET /api/todos': {status: 200, body: [renamed]}});
  await user.click(save);

  expect(await screen.findByRole('link', {name: renamed.title})).toBeInTheDocument();
  expect(fakeApi.PUT).toHaveBeenCalledWith('/api/todos/{key}', {
    params: {path: {key: 'ZEN00003'}},
    body: {title: 'Dinner with Eddie', description: 'At noon.'},
  });
});
