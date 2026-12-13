// Dienstwagen (PhuOS Phase 2, Paket 4, lesender Teil): letzter km-Stand, Ölwechsel,
// fehlende Tankbelege. Quelle: Tankprotokoll im Vault.
import { WidgetCard } from "@/ui/WidgetCard";
import type { WidgetState } from "@/ui/WidgetCard";
import { useVehicle } from "@/hooks/useVehicle";
import { FuelReceiptForm } from "@/components/widgets/FuelReceiptForm";

const km = (n?: number) => (n == null ? "–" : `${n.toLocaleString("de-DE")} km`);
const date = (day: string) => new Date(`${day}T12:00:00`).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" });

export function VehicleWidget() {
  const { data, loading, error, updatedAt, refetch } = useVehicle();

  let state: WidgetState | undefined;
  if (error) state = "offline";
  else if (loading) state = "loading";
  else if (!data || data.letzterKm == null) state = "empty";

  const handlungsbedarf = !!data && (data.oelwechsel.ueberfaellig || data.fehlendeBelege.length > 0 || data.luecken.length > 0);
  const status = error ? "error" : handlungsbedarf ? "action" : "ok";
  const oel = data?.oelwechsel;

  return (
    <WidgetCard
      title="Dienstwagen"
      source="Tankprotokoll · Vault"
      updatedAt={updatedAt}
      status={status}
      state={state}
      stateMessage={error ?? "Noch kein km-Stand im Tankprotokoll."}
    >
      {data && (
        <>
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <p className="text-2xl font-semibold text-fg">{km(data.letzterKm)}</p>
            <p className="text-sm text-muted">
              {data.kennzeichen}
              {data.letzterKmDatum ? ` · Stand ${date(data.letzterKmDatum)}` : ""}
            </p>
          </div>

          {oel && (
            <div
              className={`mb-3 rounded-xl border p-3 ${oel.ueberfaellig ? "border-ok/40 bg-ok/10" : "border-border"}`}
            >
              <p className="text-sm font-semibold text-fg">
                Ölwechsel {oel.ueberfaellig ? "überfällig" : "fällig bei"} {km(oel.faelligKm)}
              </p>
              <p className="text-sm text-fg">
                {oel.restKm == null
                  ? "Rest unbekannt"
                  : oel.ueberfaellig
                    ? `${Math.abs(oel.restKm).toLocaleString("de-DE")} km drüber`
                    : `noch ${oel.restKm.toLocaleString("de-DE")} km`}
              </p>
            </div>
          )}

          <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
            <dt className="text-muted">Verbrauch zuletzt</dt>
            <dd className="text-right tabular-nums text-fg">
              {data.letzterVerbrauch ? `${data.letzterVerbrauch.lPro100.toLocaleString("de-DE")} l/100 km` : "–"}
            </dd>
            <dt className="text-muted">Tankstopps erfasst</dt>
            <dd className="text-right tabular-nums text-fg">{data.tankstopps}</dd>
          </dl>

          {(data.fehlendeBelege.length > 0 || data.luecken.length > 0) && (
            <div className="mt-3 border-t border-border/40 pt-3">
              <p className="mb-1 text-sm font-semibold text-fg">Belege prüfen</p>
              <ul className="space-y-1 text-sm text-fg">
                {data.fehlendeBelege.map((b) => (
                  <li key={b.datum + b.station}>
                    Beleg fehlt: {date(b.datum)}, {b.station.split(",").slice(0, 1).join("")}
                  </li>
                ))}
                {data.luecken.map((l) => (
                  <li key={l.von + l.bis}>
                    {l.kmAbstand.toLocaleString("de-DE")} km zwischen {date(l.von)} und {date(l.bis)} – Beleg dazwischen?
                  </li>
                ))}
              </ul>
            </div>
          )}

          <FuelReceiptForm onSaved={() => void refetch()} />
        </>
      )}
    </WidgetCard>
  );
}
