import { useCallback, useEffect, useState } from 'react';
import { portfolioApi } from '../services/api';
import type { PortfolioPayload } from '../types/portfolio';

export function usePortfolio() {
  const [data, setData] = useState<PortfolioPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const payload = await portfolioApi.getPortfolio();
      setData(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load portfolio data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { data, loading, error, refresh: load };
}
