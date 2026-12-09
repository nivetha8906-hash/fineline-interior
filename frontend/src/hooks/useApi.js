import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Small data-fetching hook used by the public pages.
 *
 *   const { data, loading, error, reload } = useApi(() => projectsApi.list(), []);
 *
 * `request` must be stable (wrap it in useCallback or pass a service function
 * that takes no arguments).
 */
export default function useApi(request, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const requestRef = useRef(request);
  requestRef.current = request;

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await requestRef.current();
      setData(result);
    } catch (err) {
      setError(err.message || 'Unable to load this content');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError(null);
    requestRef
      .current()
      .then((result) => {
        if (active) setData(result);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load this content');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data, loading, error, reload: load };
}
