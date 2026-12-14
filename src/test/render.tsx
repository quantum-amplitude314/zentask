import {ChakraProvider} from '@chakra-ui/react';
import {render} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type {ReactNode} from 'react';
import {MemoryRouter} from 'react-router';
import '../i18n/i18n';
import {system} from '../theme/system';

export const renderAt = (path: string, ui: ReactNode) => {
  const user = userEvent.setup();
  const rendered = render(
    <ChakraProvider value={system}>
      <MemoryRouter initialEntries={[path]}>{ui}</MemoryRouter>
    </ChakraProvider>
  );

  return {user, ...rendered};
};
