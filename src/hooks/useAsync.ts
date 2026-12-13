import { useEffect, useState } from 'react';

export interface AsyncState<T> {
  data: T | undefined;
  loading: boolean;
  error: boolean;
  retry: () => void;
}

export function useAsync<T>(load: () => Promise<T>): AsyncState<T> {
  const [data, setData] = useState<T | undefined>(undefined);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;
    setError(false);
    load().then(
      (value) => alive && setData(value),
      () => alive && setError(true),
    );
    return () => {
      alive = false;
    };
    // `load` vem dos serviços e é estável
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  return { data, loading: data === undefined && !error, error, retry: () => setAttempt((n) => n + 1) };
}
