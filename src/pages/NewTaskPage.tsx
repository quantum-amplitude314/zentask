import {useTranslation} from 'react-i18next';
import {api} from '../api/client';
import {settle} from '../api/settle';
import {useTaskSubmit} from '../api/useTaskSubmit';
import {Card} from '../components/Card';
import {PageHeader} from '../components/PageHeader';
import {TaskForm} from '../components/TaskForm';

const blank = {title: '', description: ''};

export function NewTaskPage() {
  const {t} = useTranslation();
  const form = useTaskSubmit({
    save: (body) => settle(api.POST('/api/todos', {body})),
    messages: {409: t('task.limitReached')},
  });

  return (
    <Card>
      <PageHeader title={t('task.new')} />
      <TaskForm mode="create" saved={blank} {...form} />
    </Card>
  );
}
