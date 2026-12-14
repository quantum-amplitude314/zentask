import {Box} from '@chakra-ui/react';
import type {ReactNode} from 'react';

/** The prototype's white card. */
export function Card({children}: {children: ReactNode}) {
  return (
    <Box
      bg="fill.white"
      borderRadius="16px"
      p={{base: '4', sm: '6'}}
      boxShadow="0 1px 2px rgba(0, 17, 65, 0.05)"
    >
      {children}
    </Box>
  );
}
