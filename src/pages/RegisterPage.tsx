import {Heading, Link, Text} from '@chakra-ui/react';
import {useTranslation} from 'react-i18next';
import {Link as RouterLink} from 'react-router';
import {api} from '../api/client';
import {settle} from '../api/settle';
import type {Credentials} from '../api/types';
import {useSubmit} from '../api/useSubmit';
import {useAuth} from '../auth/AuthContext';
import {CredentialsForm} from '../components/CredentialsForm';

export function RegisterPage() {
  const {t} = useTranslation();
  const {setUser} = useAuth();
  const form = useSubmit({
    save: (body: Credentials) => settle(api.POST('/api/register', {body})),
    onSaved: setUser,
  });

  return (
    <>
      <Heading as="h1" fontSize="heading.3" fontWeight="heading.1">
        {t('register.title')}
      </Heading>
      <Text fontSize="text.small" color="text.secondary" mt="2" mb="6">
        {t('register.intro')}
      </Text>
      <CredentialsForm
        {...form}
        submitLabel={t('register.submit')}
        passwordAutoComplete="new-password"
      />
      <Text fontSize="text.small" color="text.secondary" textAlign="center" mt="4">
        {t('register.haveAccount')}{' '}
        <Link asChild color="fill.brand" fontWeight="text.alternative">
          <RouterLink to="/login">{t('register.toLogin')}</RouterLink>
        </Link>
      </Text>
    </>
  );
}
