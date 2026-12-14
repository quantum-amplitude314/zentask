import {useState} from 'react';
import {useTranslation} from 'react-i18next';
import {useAuth} from '../auth/AuthContext';
import type {FieldErrors, Settled} from './settle';

type SubmitOptions<V, R> = {
  save: (values: V) => Promise<Settled<R>>;
  onSaved: (data: R) => void;
  messages?: Partial<Record<number, string>>;
};

export const useSubmit = <V, R>({save, onSaved, messages = {}}: SubmitOptions<V, R>) => {
  const {t} = useTranslation();
  const {setUser} = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string>();

  const submit = async (values: V) => {
    setSubmitting(true);
    setFieldErrors({});
    setFormError(undefined);
    const result = await save(values);
    setSubmitting(false);
    if (result.ok) return onSaved(result.data);

    const {status} = result;
    if (status === 422) return setFieldErrors(result.fieldErrors);

    const message = messages[status];
    if (message) return setFormError(message);
    if (status === 401) return setUser(null);

    setFormError(t('request.failed'));
  };
  const form = {submitting, fieldErrors, formError, onSubmit: submit};

  return form;
};
