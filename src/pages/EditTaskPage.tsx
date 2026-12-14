import {Navigate, useParams} from 'react-router';
import {api} from '../api/client';
import {settle} from '../api/settle';
import {useLoad} from '../api/useLoad';
import {useTaskSubmit} from '../api/useTaskSubmit';
import {Card} from '../components/Card';
import {DelayedSpinner} from '../components/DelayedSpinner';
import {PageHeader} from '../components/PageHeader';
import {RequestError} from '../components/RequestError';
import {TaskForm} from '../components/TaskForm';

export function EditTaskPage() {
  const {key = ''} = useParams();
  const todo = useLoad(key, () => settle(api.GET('/api/todos/{key}', {params: {path: {key}}})));
  const form = useTaskSubmit({
    save: (body) => settle(api.PUT('/api/todos/{key}', {params: {path: {key}}, body})),
  });
  const {state} = todo;
  if (state.status === 'failed' && state.httpStatus === 404) return <Navigate to="/" replace />;
  const saved = state.status === 'ready' ? state.data : undefined;

  return (
    <Card>
      <PageHeader title={saved?.title} todoKey={saved?.key} />
      {state.status === 'loading' && <DelayedSpinner />}
      {state.status === 'failed' && <RequestError onRetry={todo.retry} />}
      {saved && (
        <TaskForm
          mode="edit"
          saved={{title: saved.title, description: saved.description}}
          {...form}
        />
      )}
    </Card>
  );
}
