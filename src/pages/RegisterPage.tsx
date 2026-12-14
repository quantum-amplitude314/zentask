import {Heading} from '@chakra-ui/react';
import {useTranslation} from 'react-i18next';

export function RegisterPage() {
  const {t} = useTranslation();

  return (
    <Heading as="h1" fontSize="heading.3" fontWeight="heading.1">
      {t('register.title')}
    </Heading>
  );
}
