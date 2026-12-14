import {createContext, type ReactNode, useContext, useEffect, useState} from 'react';
import {api} from '../api/client';
import {settle} from '../api/settle';
import type {User} from '../api/types';
import {DelayedSpinner} from '../components/DelayedSpinner';
import {RequestError} from '../components/RequestError';

type Session = {status: 'loading'} | {status: 'failed'} | {status: 'ready'; user: User | null};

type Auth = {user: User | null; setUser: (user: User | null) => void};

const AuthContext = createContext<Auth | null>(null);

export function AuthProvider({children}: {children: ReactNode}) {
  const [session, setSession] = useState<Session>({status: 'loading'});
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    settle(api.GET('/api/me')).then((result) => {
      if (ignore) return;
      if (result.ok) return setSession({status: 'ready', user: result.data});
      if (result.status === 401) return setSession({status: 'ready', user: null});

      setSession({status: 'failed'});
    });

    return () => {
      ignore = true;
    };
  }, [attempt]);

  const retry = () => {
    setSession({status: 'loading'});
    setAttempt((count) => count + 1);
  };
  const setUser = (user: User | null) => setSession({status: 'ready', user});

  if (session.status === 'loading') return <DelayedSpinner />;
  if (session.status === 'failed') return <RequestError onRetry={retry} />;

  return <AuthContext value={{user: session.user, setUser}}>{children}</AuthContext>;
}

export const useAuth = () => {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth needs an AuthProvider.');

  return auth;
};

export const useUser = () => {
  const {user} = useAuth();
  if (!user) throw new Error('useUser needs a logged-in user.');

  return user;
};
