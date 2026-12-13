import { useCallback, useState } from "react";
import { API_BASE } from "@/lib/api";
import { authFetch } from "@/lib/auth";

export interface FuelSuggestion {
  datum?: string;
  uhrzeit?: string;
  station?: string;
  liter?: number;
  eurProLiter?: number;
  betrag?: number;
  km?: number;
  beleg?: string;
  kennzeichenGefunden: boolean;
  unsicher: string[];
}

export interface FuelDraft {
  paperlessId: number;
  documentUrl: string;
  suggestion: FuelSuggestion;
}

export interface FuelForm {
  datum: string;
  uhrzeit: string;
  station: string;
  liter: string;
  eurProLiter: string;
  betrag: string;
  km: string;
  beleg: string;
}

const MAX_BYTES = 10 * 1024 * 1024;

const toBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] ?? "");
    r.onerror = () => reject(new Error("Datei nicht lesbar"));
    r.readAsDataURL(file);
  });

const num = (s: string) => parseFloat(s.replace(",", "."));

async function errorText(res: Response): Promise<string> {
  try {
    const j = await res.json();
    return j.message ?? j.error ?? `HTTP ${res.status}`;
  } catch {
    return `HTTP ${res.status}`;
  }
}

/** Tankbeleg erfassen (api-hub `/work/fuel/receipt` → Vorschlag → `/work/fuel/confirm`). */
export function useFuelReceipt(onSaved?: () => void) {
  const [phase, setPhase] = useState<"idle" | "uploading" | "review" | "saving" | "done">("idle");
  const [draft, setDraft] = useState<FuelDraft | null>(null);
  const [form, setForm] = useState<FuelForm | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hinweise, setHinweise] = useState<string[]>([]);

  const reset = useCallback(() => {
    setPhase("idle");
    setDraft(null);
    setForm(null);
    setError(null);
    setHinweise([]);
  }, []);

  const upload = useCallback(async (file: File) => {
    setError(null);
    if (file.size > MAX_BYTES) {
      setError("Datei ist größer als 10 MB");
      return;
    }
    setPhase("uploading");
    try {
      const res = await authFetch(`${API_BASE}/work/fuel/receipt`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: file.name || "beleg.jpg", mime: file.type || "image/jpeg", dataBase64: await toBase64(file) }),
      });
      if (!res.ok) throw new Error(await errorText(res));
      const j = (await res.json()) as { documentId: number; documentUrl: string; suggestion: FuelSuggestion };
      const s = j.suggestion;
      setDraft({ paperlessId: j.documentId, documentUrl: j.documentUrl, suggestion: s });
      setForm({
        datum: s.datum ?? "",
        uhrzeit: s.uhrzeit ?? "",
        station: s.station ?? "",
        liter: s.liter != null ? String(s.liter).replace(".", ",") : "",
        eurProLiter: s.eurProLiter != null ? String(s.eurProLiter).replace(".", ",") : "",
        betrag: s.betrag != null ? String(s.betrag).replace(".", ",") : "",
        km: s.km != null ? String(s.km) : "",
        beleg: s.beleg ?? "",
      });
      setPhase("review");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload fehlgeschlagen");
      setPhase("idle");
    }
  }, []);

  const save = useCallback(async () => {
    if (!draft || !form) return;
    setError(null);
    setPhase("saving");
    try {
      const body = {
        paperlessId: draft.paperlessId,
        datum: form.datum,
        ...(form.uhrzeit ? { uhrzeit: form.uhrzeit } : {}),
        station: form.station.trim(),
        liter: num(form.liter),
        ...(form.eurProLiter ? { eurProLiter: num(form.eurProLiter) } : {}),
        betrag: num(form.betrag),
        km: parseInt(form.km, 10),
        ...(form.beleg ? { beleg: form.beleg.trim() } : {}),
      };
      const res = await authFetch(`${API_BASE}/work/fuel/confirm`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error(await errorText(res));
      const j = (await res.json()) as { hinweise?: string[] };
      setHinweise(j.hinweise ?? []);
      setPhase("done");
      onSaved?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Speichern fehlgeschlagen");
      setPhase("review");
    }
  }, [draft, form, onSaved]);

  return { phase, draft, form, setForm, error, hinweise, upload, save, reset };
}
