import {api} from './client';
import {settle} from './settle';
import {useLoad} from './useLoad';

export const useTodo = (key: string) => {
  const {state, retry, update} = useLoad({
    key,
    load: () => settle(api.GET('/api/todos/{key}', {params: {path: {key}}})),
  });
  const {status} = state;
  const todo = status === 'ready' ? state.data : undefined;
  const missing = status === 'failed' && state.httpStatus === 404;
  const loaded = {status, todo, missing, retry, update};

  return loaded;
};
