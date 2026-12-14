import {Navigate, useNavigate, useParams} from 'react-router';
import {api} from '../api/client';
import {settle} from '../api/settle';
import type {TaskValues} from '../api/types';
import {useSubmit} from '../api/useSubmit';
import {useTodo} from '../api/useTodo';
import {Card} from '../components/Card';
import {DelayedSpinner} from '../components/DelayedSpinner';
import {PageHeader} from '../components/PageHeader';
import {RequestError} from '../components/RequestError';
import {TaskForm} from '../components/TaskForm';

export function EditTaskPage() {
  const {key = ''} = useParams();
  const navigate = useNavigate();
  const {status, todo, missing, retry} = useTodo(key);
  const form = useSubmit({
    save: (body: TaskValues) => settle(api.PUT('/api/todos/{key}', {params: {path: {key}}, body})),
    onSaved: () => navigate('/'),
  });
  if (missing) return <Navigate to="/" replace />;

  return (
    <Card>
      <PageHeader title={todo?.title} todoKey={todo?.key} />
      {status === 'loading' && <DelayedSpinner />}
      {status === 'failed' && <RequestError onRetry={retry} />}
      {todo && <TaskForm mode="edit" saved={todo} {...form} />}
    </Card>
  );
}
