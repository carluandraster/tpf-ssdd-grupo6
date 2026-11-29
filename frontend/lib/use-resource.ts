import { useCallback, useEffect, useState } from 'react';
import { api, message } from './api';
import { useSession } from './session';

export function useResource<T>(
  path: string | null,
  refreshMs = 0,
  load: (path: string, token: string, options: RequestInit) => Promise<T> = api,
) {
  const { token } = useSession();
  const [result, setResult] = useState<{
    path: string | null;
    data: T | null;
    error: string;
    loading: boolean;
  }>({ path: null, data: null, error: '', loading: true });
  const [version, setVersion] = useState(0);
  const reload = useCallback(() => setVersion((n) => n + 1), []);
  useEffect(() => {
    if (!path || !token) {
      setResult({ path, data: null, error: '', loading: false });
      return;
    }
    const controller = new AbortController();
    setResult((previous) => ({
      path,
      data: previous.path === path ? previous.data : null,
      error: '',
      loading: true,
    }));
    load(path, token, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setResult({ path, data, error: '', loading: false });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setResult({ path, data: null, error: message(error), loading: false });
      });
    return () => controller.abort();
  }, [path, token, version, load]);
  useEffect(() => {
  if (!path || !token || !refreshMs) return;
  if (result.loading || result.path !== path) return;

  const timer = window.setTimeout(() => {
    reload();
  }, refreshMs);

  const refreshOnFocus = () => {
    if (!document.hidden) {
      reload();
    }
  };

  window.addEventListener('focus', refreshOnFocus);

  document.addEventListener(
    'visibilitychange',
    refreshOnFocus,
  );

  return () => {
    window.clearTimeout(timer);

    window.removeEventListener(
      'focus',
      refreshOnFocus,
    );

    document.removeEventListener(
      'visibilitychange',
      refreshOnFocus,
    );
  };
}, [
  path,
  token,
  refreshMs,
  reload,
  result.loading,
  result.path,
]);
  return {
    data: result.path === path ? result.data : null,
    error: result.path === path ? result.error : '',
    loading: result.path !== path || result.loading,
    reload,
  };
}
