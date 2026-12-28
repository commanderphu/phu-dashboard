// Tankbeleg erfassen (PhuOS Phase 2, Paket 4, Teil 2): Foto → Paperless-OCR → Vorschlag prüfen → speichern.
// Das Formular ist die Rückfrage: gespeichert wird erst nach „Speichern“.
import { useEffect, useRef, useState } from "react";
import { Camera, Loader2 } from "lucide-react";
import { useFuelReceipt, type FuelForm } from "@/hooks/useFuelReceipt";

const FIELDS: { key: keyof FuelForm; label: string; type?: string; inputMode?: "decimal" | "numeric" | "text" }[] = [
  { key: "datum", label: "Datum", type: "date" },
  { key: "uhrzeit", label: "Uhrzeit", type: "time" },
  { key: "station", label: "Tankstelle" },
  { key: "liter", label: "Liter", inputMode: "decimal" },
  { key: "eurProLiter", label: "€/l", inputMode: "decimal" },
  { key: "betrag", label: "Betrag €", inputMode: "decimal" },
  { key: "km", label: "km-Stand (Tacho)", inputMode: "numeric" },
  { key: "beleg", label: "Belegnr." },
];

const input =
  "rounded-lg border border-border bg-elev px-3 py-2 text-sm text-fg placeholder:text-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-ok";

export function FuelReceiptForm({ onSaved }: { onSaved: () => void }) {
  const { phase, draft, form, setForm, error, hinweise, upload, save, reset } = useFuelReceipt(onSaved);
  const fileRef = useRef<HTMLInputElement>(null);
  // Rückfrage vor dem Upload: das Foto geht in Paperless, bevor man die Werte prüft
  // (und bleibt dort auch nach „Verwerfen“). Deshalb erst Vorschau, dann ablegen.
  const [pending, setPending] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!pending || !pending.type.startsWith("image/")) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(pending);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [pending]);
  const unsicher = new Set(draft?.suggestion.unsicher ?? []);

  return (
    <div className="mt-3 border-t border-border/40 pt-3">
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,application/pdf"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) setPending(f);
          e.target.value = "";
        }}
      />

      {pending && phase === "idle" && (
        <div className="space-y-2" role="group" aria-label="Beleg in Paperless ablegen">
          <p className="text-sm font-semibold text-fg">Beleg in Paperless ablegen?</p>
          {previewUrl && (
            <img src={previewUrl} alt="Vorschau des Tankbelegs" className="max-h-64 w-full rounded-lg border border-border object-contain" />
          )}
          <p className="text-xs text-muted">
            {pending.name || "beleg"} · {(pending.size / 1024).toFixed(0)} kB. Die Datei wird in Paperless gespeichert und per OCR gelesen.
            Sie bleibt dort auch, wenn du die Werte danach verwirfst.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                const f = pending;
                setPending(null);
                void upload(f);
              }}
              className="min-h-12 flex-1 rounded-xl bg-ok/20 px-4 py-3 text-sm font-semibold text-ok hover:bg-ok/30"
            >
              In Paperless ablegen
            </button>
            <button
              type="button"
              onClick={() => setPending(null)}
              className="min-h-12 rounded-xl border border-border px-4 py-3 text-sm text-muted hover:text-fg"
            >
              Abbrechen
            </button>
          </div>
        </div>
      )}

      {!pending && (phase === "idle" || phase === "uploading") && (
        <button
          type="button"
          disabled={phase === "uploading"}
          onClick={() => fileRef.current?.click()}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-ok/20 px-4 py-3 text-sm font-semibold text-ok hover:bg-ok/30 disabled:opacity-60"
        >
          {phase === "uploading" ? <Loader2 className="h-5 w-5 animate-spin" /> : <Camera className="h-5 w-5" />}
          {phase === "uploading" ? "Beleg wird gelesen …" : "Tankbeleg erfassen"}
        </button>
      )}

      {(phase === "review" || phase === "saving") && form && draft && (
        <div className="space-y-2">
          <p className="text-sm font-semibold text-fg">Werte prüfen</p>
          <p className="text-xs text-muted">
            Aus dem Foto gelesen und in Paperless abgelegt. Bitte mit dem Beleg abgleichen
            {unsicher.size > 0 ? " – markierte Felder hat die Erkennung nicht gefunden." : "."}
          </p>
          {!draft.suggestion.kennzeichenGefunden && (
            <p className="text-xs text-fg">Kennzeichen HH-WE 1038 steht nicht im erkannten Text – richtiger Beleg?</p>
          )}
          <div className="grid grid-cols-2 gap-2">
            {FIELDS.map((f) => (
              <label key={f.key} className={`flex flex-col gap-1 text-xs text-muted ${f.key === "station" ? "col-span-2" : ""}`}>
                {f.label}
                <input
                  type={f.type ?? "text"}
                  inputMode={f.inputMode}
                  value={form[f.key]}
                  onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                  className={`${input} ${unsicher.has(f.key) || (f.key === "km" && !form.km) ? "border-ok" : ""}`}
                />
              </label>
            ))}
          </div>
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              disabled={phase === "saving"}
              onClick={() => void save()}
              className="min-h-12 flex-1 rounded-xl bg-ok/20 px-4 py-3 text-sm font-semibold text-ok hover:bg-ok/30 disabled:opacity-60"
            >
              {phase === "saving" ? "Speichert …" : "Speichern"}
            </button>
            <button
              type="button"
              disabled={phase === "saving"}
              onClick={reset}
              className="min-h-12 rounded-xl border border-border px-4 py-3 text-sm text-muted hover:text-fg"
            >
              Verwerfen
            </button>
          </div>
          <a href={draft.documentUrl} target="_blank" rel="noreferrer" className="block text-xs text-muted underline">
            Beleg in Paperless öffnen
          </a>
        </div>
      )}

      {phase === "done" && (
        <div className="space-y-2">
          <p className="text-sm font-semibold text-fg">Tankbeleg gespeichert.</p>
          {hinweise.map((h) => (
            <p key={h} className="text-sm text-fg">
              Hinweis: {h}
            </p>
          ))}
          <p className="text-xs text-muted">Ins Tankprotokoll im Vault übernimmt Claude bei Gelegenheit.</p>
          <button type="button" onClick={reset} className="min-h-12 rounded-xl border border-border px-4 py-3 text-sm text-muted hover:text-fg">
            Noch einen Beleg
          </button>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-2 text-sm text-fg">
          Fehler: {error}
        </p>
      )}
    </div>
  );
}
