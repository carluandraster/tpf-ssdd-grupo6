import { useCallback, useEffect, useState } from 'react';
import { api, message } from './api';
import { useSession } from './session';

export function useResource<T>(path: string | null, refreshMs = 0) {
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
    api<T>(path, token, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setResult({ path, data, error: '', loading: false });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setResult({ path, data: null, error: message(error), loading: false });
      });
    return () => controller.abort();
  }, [path, token, version]);
  useEffect(() => {
    if (!path || !refreshMs) return;
    const timer = setInterval(() => {
      if (!document.hidden) reload();
    }, refreshMs);
    window.addEventListener('focus', reload);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', reload);
    };
  }, [path, refreshMs, reload]);
  return {
    data: result.path === path ? result.data : null,
    error: result.path === path ? result.error : '',
    loading: result.path !== path || result.loading,
    reload,
  };
}
