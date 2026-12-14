import {Heading, Link, Text} from '@chakra-ui/react';
import {useTranslation} from 'react-i18next';
import {Link as RouterLink} from 'react-router';
import {api} from '../api/client';
import {settle} from '../api/settle';
import type {Credentials} from '../api/types';
import {useSubmit} from '../api/useSubmit';
import {useAuth} from '../auth/AuthContext';
import {CredentialsForm} from '../components/CredentialsForm';

export function LoginPage() {
  const {t} = useTranslation();
  const {setUser} = useAuth();
  const form = useSubmit({
    save: (body: Credentials) => settle(api.POST('/api/login', {body})),
    onSaved: setUser,
    messages: {401: t('login.failed')},
  });

  return (
    <>
      <Heading as="h1" fontSize="heading.3" fontWeight="heading.1">
        {t('login.title')}
      </Heading>
      <Text fontSize="text.small" color="text.secondary" mt="2" mb="6">
        {t('login.intro')}
      </Text>
      <CredentialsForm
        {...form}
        submitLabel={t('login.submit')}
        passwordAutoComplete="current-password"
      />
      <Text fontSize="text.small" color="text.secondary" textAlign="center" mt="4">
        {t('login.noAccount')}{' '}
        <Link asChild color="fill.brand" fontWeight="text.alternative">
          <RouterLink to="/register">{t('login.toRegister')}</RouterLink>
        </Link>
      </Text>
    </>
  );
}
