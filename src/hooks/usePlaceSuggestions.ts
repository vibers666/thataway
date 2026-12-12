import { useEffect, useState } from 'react';
import { searchPlaces, type PlaceSearchOptions, type PlaceSuggestion } from '../lib/placeSearch';

const DEBOUNCE_MS = 450;
const MIN_QUERY_LENGTH = 3;
/** A server that hangs counts as unavailable instead of spinning forever. */
const REQUEST_TIMEOUT_MS = 8000;

/** Debounced suggestions while the user types; at most one request in flight. */
export function usePlaceSuggestions(query: string, options: PlaceSearchOptions) {
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const trimmed = query.trim();
  const { countryCode, near } = options;
  const nearKey = near ? `${near.latitude.toFixed(2)},${near.longitude.toFixed(2)}` : '';

  useEffect(() => {
    if (trimmed.length < MIN_QUERY_LENGTH) {
      setSuggestions([]);
      setLoading(false);
      setError(false);
      return;
    }

    const controller = new AbortController();
    let cancelled = false;
    let requestTimeout: ReturnType<typeof setTimeout> | undefined;

    const timer = setTimeout(async () => {
      setLoading(true);
      requestTimeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
      try {
        const results = await searchPlaces(trimmed, { countryCode, near }, controller.signal);
        setSuggestions(results);
        setError(false);
      } catch (err) {
        if (cancelled) return;
        console.warn('[suggestions] search failed or timed out', err);
        setSuggestions([]);
        setError(true);
      } finally {
        clearTimeout(requestTimeout);
        if (!cancelled) setLoading(false);
      }
    }, DEBOUNCE_MS);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      clearTimeout(requestTimeout);
      controller.abort();
    };
    // `near` is tracked through `nearKey` so small GPS jitter does not trigger new searches.
  }, [trimmed, countryCode, nearKey]);

  return { suggestions, loading, error };
}
