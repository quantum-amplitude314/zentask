import {ChakraProvider} from '@chakra-ui/react';
import {render} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type {ReactNode} from 'react';
import {MemoryRouter} from 'react-router';
import '../i18n/i18n';
import {system} from '../theme/system';

/** Renders the UI at a URL with the app's providers, and returns a user to act with. */
export const renderAt = (path: string, ui: ReactNode) => {
  const user = userEvent.setup();
  const rendered = render(
    <ChakraProvider value={system}>
      <MemoryRouter initialEntries={[path]}>{ui}</MemoryRouter>
    </ChakraProvider>
  );

  return {user, ...rendered};
};
