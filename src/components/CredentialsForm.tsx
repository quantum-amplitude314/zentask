import {Button, Input, Text} from '@chakra-ui/react';
import {type FormEvent, useState} from 'react';
import {useTranslation} from 'react-i18next';
import type {components} from '../api/schema';
import type {FieldErrors} from '../api/settle';
import forwardIcon from '../assets/icons/icon-forward.svg';
import {AssetIcon} from './AssetIcon';
import {FormField} from './FormField';
import {PasswordInput} from './PasswordInput';

export type Credentials = components['schemas']['RegisterRequest'];

type CredentialsFormProps = {
  submitLabel: string;
  passwordAutoComplete: 'current-password' | 'new-password';
  submitting: boolean;
  fieldErrors?: FieldErrors;
  formError?: string;
  onSubmit: (credentials: Credentials) => void;
};

/** Username and password, as login and register ask for them. An empty field stops the submit. */
export function CredentialsForm({
  submitLabel,
  passwordAutoComplete,
  submitting,
  fieldErrors = {},
  formError,
  onSubmit,
}: CredentialsFormProps) {
  const {t} = useTranslation();
  const [emptyFields, setEmptyFields] = useState<FieldErrors>({});

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const credentials = {
      username: String(form.get('username')).trim(),
      password: String(form.get('password')),
    };
    const empty = Object.entries(credentials)
      .filter(([, value]) => !value)
      .map(([name]) => [name, t('field.mandatory')]);
    setEmptyFields(Object.fromEntries(empty));
    if (empty.length === 0) onSubmit(credentials);
  };
  const errors = {...fieldErrors, ...emptyFields};

  return (
    <form noValidate onSubmit={submit}>
      <FormField label={t('field.username')} required error={errors.username}>
        <Input name="username" autoComplete="username" />
      </FormField>
      <FormField label={t('field.password')} required error={errors.password}>
        <PasswordInput name="password" autoComplete={passwordAutoComplete} />
      </FormField>
      {formError && (
        <Text role="alert" color="text.danger" fontSize="text.small" mb="4">
          {formError}
        </Text>
      )}
      <Button type="submit" width="full" loading={submitting}>
        {submitLabel}
        <AssetIcon src={forwardIcon} />
      </Button>
    </form>
  );
}
