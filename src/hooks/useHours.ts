import { useCallback, useEffect, useState } from "react";
import { API_BASE } from "@/lib/api";
import { authFetch } from "@/lib/auth";

export interface HoursDay {
  day: string;
  weekday: string;
  ab?: string;
  an?: string;
  bruttoMin?: number;
  pauseMin?: number;
  pauseSource?: string;
  nettoMin?: number;
  open?: boolean;
  gap?: string;
}

export interface HoursWeek {
  ok: boolean;
  week: string;
  from: string;
  to: string;
  days: HoursDay[];
  sumBruttoMin: number;
  sumPauseMin: number;
  sumNettoMin: number;
  targetMin: number;
  saldoMin: number;
  gaps: string[];
}

/** Arbeitszeit der Woche (api-hub `/work/hours`, PhuOS Phase 2 Paket 5). Ohne `week` die laufende Woche. */
export function useHours(week?: string, intervalMs = 5 * 60_000) {
  const [data, setData] = useState<HoursWeek | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);

  const load = useCallback(async () => {
    try {
      const q = week ? `?week=${encodeURIComponent(week)}` : "";
      const res = await authFetch(`${API_BASE}/work/hours${q}`);
      if (!res.ok) throw new Error(res.status === 401 ? "Nicht angemeldet" : `HTTP ${res.status}`);
      setData(await res.json());
      setError(null);
      setUpdatedAt(new Date());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Arbeitszeit nicht erreichbar");
    } finally {
      setLoading(false);
    }
  }, [week]);

  useEffect(() => {
    load();
    const id = setInterval(load, intervalMs);
    return () => clearInterval(id);
  }, [load, intervalMs]);

  return { data, loading, error, updatedAt, refetch: load };
}
