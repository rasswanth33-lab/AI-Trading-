import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client.js';

export function useTradingDashboard(mode) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async (refresh = false) => {
    setLoading(true);
    setError('');

    try {
      const response = refresh ? await api.refreshSignals(mode) : await api.getDashboard(mode);
      setData(response);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard.');
    } finally {
      setLoading(false);
    }
  }, [mode]);

  useEffect(() => {
    load(false);
  }, [load]);

  return {
    data,
    loading,
    error,
    reload: () => load(true),
  };
}
