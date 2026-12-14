import {useState} from 'react';
import {useTranslation} from 'react-i18next';
import {useNavigate} from 'react-router';
import {useAuth} from '../auth/AuthContext';
import type {TaskValues} from '../components/canSave';
import type {Todo} from '../components/TodoItem';
import type {FieldErrors, Settled} from './settle';

type TaskSubmitOptions = {
  save: (values: TaskValues) => Promise<Settled<Todo>>;
  messages?: Partial<Record<number, string>>;
};

export const useTaskSubmit = ({save, messages = {}}: TaskSubmitOptions) => {
  const {t} = useTranslation();
  const navigate = useNavigate();
  const {setUser} = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string>();

  const submit = async (values: TaskValues) => {
    setSubmitting(true);
    setFieldErrors({});
    setFormError(undefined);
    const result = await save(values);
    setSubmitting(false);
    if (result.ok) navigate('/');
    else if (result.status === 401) setUser(null);
    else if (result.status === 422) setFieldErrors(result.fieldErrors);
    else setFormError(messages[result.status] ?? t('request.failed'));
  };
  const form = {submitting, fieldErrors, formError, onSubmit: submit};

  return form;
};
