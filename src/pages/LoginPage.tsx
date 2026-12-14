import {Heading, Link, Text} from '@chakra-ui/react';
import {useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Link as RouterLink} from 'react-router';
import {api} from '../api/client';
import {settle} from '../api/settle';
import {useAuth} from '../auth/AuthContext';
import {type Credentials, CredentialsForm} from '../components/CredentialsForm';

export function LoginPage() {
  const {t} = useTranslation();
  const {setUser} = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string>();

  const logIn = async (credentials: Credentials) => {
    setSubmitting(true);
    setFormError(undefined);
    const result = await settle(api.POST('/api/login', {body: credentials}));
    setSubmitting(false);
    // The guest layout sends the logged-in user on to the list.
    if (result.ok) setUser(result.data);
    else setFormError(t(result.status === 401 ? 'login.failed' : 'request.failed'));
  };

  return (
    <>
      <Heading as="h1" fontSize="heading.3" fontWeight="heading.1">
        {t('login.title')}
      </Heading>
      <Text fontSize="text.small" color="text.secondary" mt="2" mb="6">
        {t('login.intro')}
      </Text>
      <CredentialsForm
        submitLabel={t('login.submit')}
        passwordAutoComplete="current-password"
        submitting={submitting}
        formError={formError}
        onSubmit={logIn}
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
