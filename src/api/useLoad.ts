import {useEffect, useEffectEvent, useState} from 'react';
import {useAuth} from '../auth/AuthContext';
import type {Settled} from './settle';

export type Loaded<T> =
  | {status: 'loading'}
  | {status: 'failed'; httpStatus: number}
  | {status: 'ready'; data: T};

type LoadOptions<T> = {key: string; load: () => Promise<Settled<T>>};

export const useLoad = <T>({key, load}: LoadOptions<T>) => {
  const {setUser} = useAuth();
  const [state, setState] = useState<Loaded<T>>({status: 'loading'});
  const [attempt, setAttempt] = useState(0);
  const loadLatest = useEffectEvent(load);
  const show = useEffectEvent((result: Settled<T>) => {
    if (result.ok) return setState({status: 'ready', data: result.data});

    const {status} = result;
    if (status === 401) return setUser(null);

    setState({status: 'failed', httpStatus: status});
  });

  useEffect(() => {
    let ignore = false;
    loadLatest().then((result) => {
      if (!ignore) show(result);
    });

    return () => {
      ignore = true;
    };
  }, [key, attempt]);

  const retry = () => {
    setState({status: 'loading'});
    setAttempt((count) => count + 1);
  };
  const update = (change: (data: T) => T) =>
    setState((current) =>
      current.status === 'ready' ? {status: 'ready', data: change(current.data)} : current
    );
  const loaded = {state, retry, update};

  return loaded;
};
