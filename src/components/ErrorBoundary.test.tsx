import {screen} from '@testing-library/react';
import {renderAt} from '../test/render';
import {ErrorBoundary} from './ErrorBoundary';

const Broken = () => {
  throw new Error('Broken on purpose');
};

test('a render error shows the 500 page with a way home', () => {
  // React reports the caught error to the console.
  jest.spyOn(console, 'error').mockImplementation(() => {});
  renderAt(
    '/',
    <ErrorBoundary>
      <Broken />
    </ErrorBoundary>
  );

  expect(screen.getByText('500')).toBeInTheDocument();
  expect(screen.getByRole('link', {name: 'Home'})).toHaveAttribute('href', '/');
});
