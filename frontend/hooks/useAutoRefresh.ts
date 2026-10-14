"use client";
import { useCallback, useEffect, useState } from "react";

export function useAutoRefresh<T>(url: string, intervalMs = 30000) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setData(await res.json());
      setLastUpdated(new Date());
      setError(false);
    } catch {
      // keep the last good data on screen and flag the error
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [url]);

  useEffect(() => {
    const first = setTimeout(load, 0);
    const tick = () => {
      if (document.visibilityState === "visible") load();
    };
    const id = setInterval(tick, intervalMs);
    document.addEventListener("visibilitychange", tick); // refresh when you return to the tab
    return () => {
      clearTimeout(first);
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [load, intervalMs]);

  return { data, loading, error, lastUpdated, refresh: load };
}
