import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Reusable custom hook for executing async fetch functions with loading/error states,
 * stale-request protection, unmount safety, and manual refetch support.
 *
 * @param {Function} fetchFunction - Async function returning a Promise.
 * @param {Array<*>} [dependencies=[]] - Optional dependency values that trigger a re-fetch.
 * @returns {{ data: *, loading: boolean, error: string|null, refetch: Function }}
 */
const useFetch = (fetchFunction, dependencies = []) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchFnRef = useRef(fetchFunction);
  fetchFnRef.current = fetchFunction;

  const isMountedRef = useRef(true);
  const requestIdRef = useRef(0);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const executeFetch = useCallback(async () => {
    const currentRequestId = requestIdRef.current + 1;
    requestIdRef.current = currentRequestId;

    setLoading(true);
    setError(null);

    try {
      const result = await fetchFnRef.current();

      // Only update state if component is still mounted and this is the latest request
      if (isMountedRef.current && requestIdRef.current === currentRequestId) {
        setData(result);
      }

      return result;
    } catch (err) {
      if (isMountedRef.current && requestIdRef.current === currentRequestId) {
        setError(err?.message || "An unexpected error occurred.");
      }
      return null;
    } finally {
      if (isMountedRef.current && requestIdRef.current === currentRequestId) {
        setLoading(false);
      }
    }
  }, []);

  const serializedDeps = JSON.stringify(dependencies);

  useEffect(() => {
    executeFetch();
  }, [executeFetch, serializedDeps]);

  return {
    data,
    loading,
    error,
    refetch: executeFetch,
  };
};

export default useFetch;
