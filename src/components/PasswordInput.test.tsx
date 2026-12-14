import {screen} from '@testing-library/react';
import {renderAt} from '../test/render';
import {PasswordInput} from './PasswordInput';

test('the eye button shows and hides the password', async () => {
  const {user} = renderAt({path: '/', ui: <PasswordInput aria-label="Password" />});
  const input = screen.getByLabelText('Password', {selector: 'input'});

  expect(input).toHaveAttribute('type', 'password');
  await user.click(screen.getByRole('button', {name: 'Show password'}));
  expect(input).toHaveAttribute('type', 'text');
  await user.click(screen.getByRole('button', {name: 'Hide password'}));
  expect(input).toHaveAttribute('type', 'password');
});
