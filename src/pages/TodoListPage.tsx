import {Heading} from '@chakra-ui/react';
import {useTranslation} from 'react-i18next';
import {useUser} from '../auth/AuthContext';

export function TodoListPage() {
  const {t} = useTranslation();
  const {username} = useUser();

  return (
    <Heading as="h1" fontSize="heading.3" fontWeight="heading.1">
      {t('todos.greeting', {username})}
    </Heading>
  );
}
