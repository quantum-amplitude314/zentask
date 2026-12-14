import {Heading, Link, Text} from '@chakra-ui/react';
import {useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Link as RouterLink} from 'react-router';
import {api} from '../api/client';
import {type FieldErrors, settle} from '../api/settle';
import {useAuth} from '../auth/AuthContext';
import {type Credentials, CredentialsForm} from '../components/CredentialsForm';

export function RegisterPage() {
  const {t} = useTranslation();
  const {setUser} = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string>();

  const register = async (credentials: Credentials) => {
    setSubmitting(true);
    setFieldErrors({});
    setFormError(undefined);
    const result = await settle(api.POST('/api/register', {body: credentials}));
    setSubmitting(false);
    // Register logs the new user in; the guest layout sends them on to the list.
    if (result.ok) setUser(result.data);
    else if (result.status === 422) setFieldErrors(result.fieldErrors);
    else setFormError(t('request.failed'));
  };

  return (
    <>
      <Heading as="h1" fontSize="heading.3" fontWeight="heading.1">
        {t('register.title')}
      </Heading>
      <Text fontSize="text.small" color="text.secondary" mt="2" mb="6">
        {t('register.intro')}
      </Text>
      <CredentialsForm
        submitLabel={t('register.submit')}
        passwordAutoComplete="new-password"
        submitting={submitting}
        fieldErrors={fieldErrors}
        formError={formError}
        onSubmit={register}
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
