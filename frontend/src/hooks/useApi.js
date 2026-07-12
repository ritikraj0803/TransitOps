import { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';

/**
 * useApi — Generic data-fetching hook for the TransitOps frontend.
 *
 * Handles loading states, error messages, and re-fetch triggers.
 * Returns data, loading flag, error string, and a manual refresh function.
 *
 * @param {string} endpoint   - API endpoint (e.g. '/vehicles')
 * @param {object} [options]  - Optional Axios params (e.g. { params: { status: 'Available' } })
 * @param {boolean} [eager]   - If false, won't fetch until refresh() is called (default: true)
 *
 * Usage:
 *   const { data: vehicles, loading, error, refresh } = useApi('/vehicles');
 *
 *   const { data: available, refresh: refetchAvailable } = useApi('/vehicles', {
 *     params: { status: 'Available' }
 *   });
 */
const useApi = (endpoint, options = {}, eager = true) => {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(eager);
  const [error, setError]     = useState('');

  const fetch = useCallback(async (overrideOptions) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(endpoint, overrideOptions || options);
      setData(res.data);
    } catch (err) {
      const message = err.response?.data?.message || `Failed to fetch ${endpoint}`;
      setError(message);
      console.error(`[useApi] ${endpoint}:`, err);
    } finally {
      setLoading(false);
    }
  }, [endpoint]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (eager) fetch();
  }, [eager, fetch]);

  return {
    data,
    loading,
    error,
    refresh: fetch,
    /** Directly update local data without a network call */
    setData,
  };
};

export default useApi;
