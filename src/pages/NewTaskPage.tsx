import {useTranslation} from 'react-i18next';
import {useNavigate} from 'react-router';
import {api} from '../api/client';
import {settle} from '../api/settle';
import type {TaskValues} from '../api/types';
import {useSubmit} from '../api/useSubmit';
import {Card} from '../components/Card';
import {PageHeader} from '../components/PageHeader';
import {TaskForm} from '../components/TaskForm';

const blank = {title: '', description: ''};

export function NewTaskPage() {
  const {t} = useTranslation();
  const navigate = useNavigate();
  const form = useSubmit({
    save: (body: TaskValues) => settle(api.POST('/api/todos', {body})),
    onSaved: () => navigate('/'),
    messages: {409: t('task.limitReached')},
  });

  return (
    <Card>
      <PageHeader title={t('task.new')} />
      <TaskForm mode="create" saved={blank} {...form} />
    </Card>
  );
}
