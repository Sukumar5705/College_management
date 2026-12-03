import { useCallback, useEffect, useState } from 'react';

export interface AsyncState<T> { data?: T; loading: boolean; error?: Error; reload: () => void; }

/** Runs `load` whenever `deps` change (or reload() is called). `loading` is derived, not set inside the effect. */
export function useAsync<T>(load: () => Promise<T>, deps: unknown[] = []): AsyncState<T> {
  const [tick, setTick] = useState(0);
  const key = `${JSON.stringify(deps)}#${tick}`;
  const [result, setResult] = useState<{ key: string; data?: T; error?: Error }>();
  useEffect(() => {
    let alive = true;
    load().then(
      (data) => { if (alive) setResult({ key, data }); },
      (error: unknown) => { if (alive) setResult({ key, error: error instanceof Error ? error : new Error(String(error)) }); },
    );
    return () => { alive = false; };
    // `load` is intentionally excluded: callers pass an inline closure; `key` captures deps + reload ticks.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const reload = useCallback(() => setTick((t) => t + 1), []);
  const fresh = result?.key === key;
  // keep showing the previous data while a reload is in flight
  return { data: result?.data, loading: !fresh, error: fresh ? result?.error : undefined, reload };
}
