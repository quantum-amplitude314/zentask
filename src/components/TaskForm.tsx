import {Button, Flex, Input, Textarea} from '@chakra-ui/react';
import {type ChangeEvent, type FormEvent, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Link} from 'react-router';
import type {FieldErrors} from '../api/settle';
import type {TaskValues} from '../api/types';
import forwardIcon from '../assets/icons/icon-forward.svg';
import {canSave, trimmed} from '../domain/canSave';
import {AssetIcon} from './AssetIcon';
import {ErrorMessage} from './ErrorMessage';
import {FormField} from './FormField';

type TaskFormProps = {
  mode: 'create' | 'edit';
  saved: TaskValues;
  submitting: boolean;
  fieldErrors: FieldErrors;
  formError?: string;
  onSubmit: (values: TaskValues) => void;
};

export function TaskForm({
  mode,
  saved,
  submitting,
  fieldErrors,
  formError,
  onSubmit,
}: TaskFormProps) {
  const {t} = useTranslation();
  const [values, setValues] = useState(saved);
  const savable = canSave({values, saved});

  const change = ({target}: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const {name, value} = target;
    setValues((current) => ({...current, [name]: value}));
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (savable) onSubmit(trimmed(values));
  };

  return (
    <form noValidate onSubmit={submit}>
      <FormField label={t('task.name')} required error={fieldErrors.title}>
        <Input name="title" value={values.title} onChange={change} />
      </FormField>
      <FormField label={t('task.description')} error={fieldErrors.description}>
        <Textarea name="description" value={values.description} onChange={change} />
      </FormField>
      {formError && <ErrorMessage mb="4">{formError}</ErrorMessage>}
      <Flex direction={{base: 'column-reverse', sm: 'row'}} justify="space-between" gap="3" mt="2">
        {mode === 'edit' ? (
          <Button variant="subtle" onClick={() => setValues(saved)}>
            {t('task.discard')}
          </Button>
        ) : (
          <Button asChild variant="subtle">
            <Link to="/">{t('task.cancel')}</Link>
          </Button>
        )}
        <Button type="submit" disabled={!savable} loading={submitting}>
          {t(mode === 'edit' ? 'task.save' : 'task.create')}
          <AssetIcon src={forwardIcon} />
        </Button>
      </Flex>
    </form>
  );
}
