import {useState} from 'react';
import {useAuth} from '../auth/AuthContext';
import type {Todo} from '../components/TodoItem';
import {api} from './client';
import {type Settled, settle} from './settle';

type TodoActionHandlers = {onToggled: (todo: Todo) => void; onDeleted: (key: string) => void};

export const useTodoActions = ({onToggled, onDeleted}: TodoActionHandlers) => {
  const {setUser} = useAuth();
  const [failed, setFailed] = useState(false);

  const run = async <T>({call, onDone}: {call: Promise<Settled<T>>; onDone: (data: T) => void}) => {
    setFailed(false);
    const result = await call;
    if (result.ok) onDone(result.data);
    else if (result.status === 401) setUser(null);
    else setFailed(true);
  };

  const toggle = ({key, done}: Todo) => {
    const init = {params: {path: {key}}};
    const call = done
      ? api.POST('/api/todos/{key}/incomplete', init)
      : api.POST('/api/todos/{key}/complete', init);

    return run({call: settle(call), onDone: onToggled});
  };

  const remove = ({key}: Todo) =>
    run({
      call: settle(api.DELETE('/api/todos/{key}', {params: {path: {key}}})),
      onDone: () => onDeleted(key),
    });

  const actions = {toggle, remove, failed};

  return actions;
};
