import {ChakraProvider} from '@chakra-ui/react';
import {render} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type {ReactNode} from 'react';
import {MemoryRouter} from 'react-router';
import '../i18n/i18n';
import {system} from '../theme/system';

type RenderAtOptions = {path: string; ui: ReactNode};

export const renderAt = ({path, ui}: RenderAtOptions) => {
  const user = userEvent.setup();
  const view = render(
    <ChakraProvider value={system}>
      <MemoryRouter initialEntries={[path]}>{ui}</MemoryRouter>
    </ChakraProvider>
  );
  const rendered = {user, ...view};

  return rendered;
};
