import { useCallback, useEffect, useState } from "react";
import { API_BASE } from "@/lib/api";
import { authFetch } from "@/lib/auth";

export interface VehicleStatus {
  ok: boolean;
  kennzeichen: string;
  letzterKm?: number;
  letzterKmDatum?: string;
  oelwechsel: { faelligKm: number; restKm?: number; ueberfaellig: boolean; erledigtKm?: number };
  letzterVerbrauch?: { von: string; bis: string; km: number; liter: number; lPro100: number };
  fehlendeBelege: { datum: string; station: string; km?: number }[];
  luecken: { von: string; bis: string; kmAbstand: number }[];
  tankstopps: number;
  quelle: string;
}

/** Dienstwagen aus dem Tankprotokoll (api-hub `/work/vehicle`, PhuOS Phase 2 Paket 4). */
export function useVehicle(intervalMs = 10 * 60_000) {
  const [data, setData] = useState<VehicleStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await authFetch(`${API_BASE}/work/vehicle`);
      if (!res.ok) throw new Error(res.status === 401 ? "Nicht angemeldet" : `HTTP ${res.status}`);
      setData(await res.json());
      setError(null);
      setUpdatedAt(new Date());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Dienstwagen nicht erreichbar");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, intervalMs);
    return () => clearInterval(id);
  }, [load, intervalMs]);

  return { data, loading, error, updatedAt, refetch: load };
}
