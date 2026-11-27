import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import { API_URL, api, ApiError, message } from './api';
import { AuthToken, Capabilities, User } from './types';

type StoredSession = { token: string; expiresAt: number };
type Session = {
  token: string | null;
  user: User | null;
  ready: boolean;
  variants: string[];
  error: string;
  signIn: (auth: AuthToken) => void;
  signOut: () => void;
  retry: () => void;
};
const Context = createContext<Session | null>(null);
const key = `sdtp-session:${API_URL}`;
export function SessionProvider({ children }: { children: ReactNode }) {
  const [stored, setStored] = useState<StoredSession | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [variants, setVariants] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const signOut = useCallback(() => {
    try {
      sessionStorage.removeItem(key);
    } catch {
      /* La sesión en memoria también se borra. */
    }
    setStored(null);
    setUser(null);
    setVariants([]);
    setError('');
    setReady(true);
  }, []);
  const signIn = useCallback((auth: AuthToken) => {
    const next = { token: auth.accessToken, expiresAt: Date.now() + auth.expiresIn * 1000 };
    try {
      sessionStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* Modo privado: sesión en memoria. */
    }
    setReady(false);
    setError('');
    setStored(next);
  }, []);
  useEffect(() => {
    try {
      const value = JSON.parse(sessionStorage.getItem(key) || 'null') as StoredSession | null;
      if (value && typeof value.token === 'string' && value.expiresAt > Date.now())
        setStored(value);
      else sessionStorage.removeItem(key);
    } catch {
      /* Almacenamiento ausente o inválido. */
    }
    setHydrated(true);
  }, []);
  useEffect(() => {
    if (!hydrated) return;
    if (!stored) {
      setReady(true);
      return;
    }
    const controller = new AbortController();
    setReady(false);
    setError('');
    Promise.all([
      api<User>('/auth/me', stored.token, { signal: controller.signal }),
      api<Capabilities>('/capabilities', null, { signal: controller.signal }).catch((error) => {
        if (error instanceof ApiError && error.status === 404)
          return { apiVersion: '1', variants: [] };
        throw error;
      }),
    ])
      .then(([profile, caps]) => {
        if (!controller.signal.aborted) {
          setUser(profile);
          setVariants(caps.variants || []);
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) setError(message(error));
      })
      .finally(() => {
        if (!controller.signal.aborted) setReady(true);
      });
    return () => controller.abort();
  }, [stored, hydrated, attempt]);
  useEffect(() => {
    if (!stored) return;
    const expire = () => {
      signOut();
      window.location.assign('/login?expired=1');
    };
    const check = () => {
      if (Date.now() >= stored.expiresAt) expire();
    };
    const unauthorized = (event: Event) => {
      if ((event as CustomEvent).detail === stored.token) expire();
    };
    const timer = setTimeout(
      expire,
      Math.max(0, Math.min(stored.expiresAt - Date.now(), 2147483647)),
    );
    window.addEventListener('focus', check);
    window.addEventListener('session-expired', unauthorized);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('focus', check);
      window.removeEventListener('session-expired', unauthorized);
    };
  }, [stored, signOut]);
  return (
    <Context.Provider
      value={{
        token: stored?.token || null,
        user,
        ready,
        variants,
        error,
        signIn,
        signOut,
        retry: () => setAttempt((n) => n + 1),
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useSession() {
  const value = useContext(Context);
  if (!value) throw new Error('Falta SessionProvider');
  return value;
}
