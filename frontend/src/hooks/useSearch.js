import { useEffect, useState } from 'react';
import { searchMusic } from '../services/musicService';

export function useSearch(initialQuery = '', filter = 'all', delay = 400) {
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState({ songs: [], artists: [], albums: [], playlists: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults({ songs: [], artists: [], albums: [], playlists: [] });
      setLoading(false);
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    const timer = setTimeout(async () => {
      try {
        const data = await searchMusic(trimmed, filter);
        if (!cancelled) {
          setResults(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err?.response?.data?.detail || 'Search failed. Please try again.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }, delay);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, filter, delay]);

  return { query, setQuery, results, loading, error };
}
