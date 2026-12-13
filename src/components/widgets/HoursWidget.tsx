// Arbeitszeit der Woche (PhuOS Phase 2, Paket 5): Haus ab → Haus an aus dem HA-Verlauf,
// Pause pauschal 30 min (gemessene Pause überschreibt), Saldo gegen 40 h.
import { WidgetCard } from "@/ui/WidgetCard";
import type { WidgetState } from "@/ui/WidgetCard";
import { useHours } from "@/hooks/useHours";

const hm = (min?: number) => {
  if (min == null) return "–";
  const sign = min < 0 ? "−" : "";
  const a = Math.abs(min);
  return `${sign}${Math.floor(a / 60)}:${String(a % 60).padStart(2, "0")}`;
};
const time = (iso?: string) =>
  iso ? new Date(iso).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }) : "–";
const date = (day: string) => new Date(`${day}T12:00:00`).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" });

export function HoursWidget() {
  const { data, loading, error, updatedAt } = useHours();

  let state: WidgetState | undefined;
  if (error) state = "offline";
  else if (loading) state = "loading";
  else if (!data || data.days.length === 0) state = "empty";

  const status = error ? "error" : data?.gaps.length ? "action" : "ok";
  const saldo = data?.saldoMin ?? 0;
  const woche = data ? `KW ${data.week.slice(-2)}` : "";

  return (
    <WidgetCard
      title={`Arbeitszeit ${woche}`.trim()}
      source="Home Assistant · Standortverlauf"
      updatedAt={updatedAt}
      status={status}
      state={state}
      stateMessage={error ?? "Noch keine Arbeitstage in dieser Woche."}
    >
      {data && (
        <>
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <p className="text-2xl font-semibold text-fg">
              {hm(data.sumNettoMin)} <span className="text-sm font-normal text-muted">h netto</span>
            </p>
            <p className={`text-sm font-medium ${saldo >= 0 ? "text-success" : "text-fg"}`}>
              {saldo >= 0 ? "+" : ""}
              {hm(saldo)} h zu 40 h
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-muted">
                  <th className="py-1 pr-2 font-medium">Tag</th>
                  <th className="py-1 pr-2 font-medium">ab</th>
                  <th className="py-1 pr-2 font-medium">an</th>
                  <th className="py-1 pr-2 font-medium">Pause</th>
                  <th className="py-1 text-right font-medium">netto</th>
                </tr>
              </thead>
              <tbody>
                {data.days.map((d) => (
                  <tr key={d.day} className="border-t border-border/60">
                    <td className="py-1.5 pr-2 text-fg">
                      {d.weekday} {date(d.day)}
                    </td>
                    {d.gap ? (
                      <td colSpan={4} className="py-1.5 text-fg">
                        Lücke: {d.gap}
                      </td>
                    ) : (
                      <>
                        <td className="py-1.5 pr-2 tabular-nums text-fg">{time(d.ab)}</td>
                        <td className="py-1.5 pr-2 tabular-nums text-fg">{d.open ? "läuft" : time(d.an)}</td>
                        <td className="py-1.5 pr-2 tabular-nums text-fg" title={d.pauseSource}>
                          {d.pauseMin} min{d.pauseSource && d.pauseSource !== "pauschal" ? " *" : ""}
                        </td>
                        <td className="py-1.5 text-right font-medium tabular-nums text-fg">{hm(d.nettoMin)}</td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-2 text-xs text-muted">
            Pause pauschal 30 min, * = gemessen oder Feierabend manuell. Wege nach dem Feierabend (privat) kann der Verlauf
            nicht erkennen.
          </p>
        </>
      )}
    </WidgetCard>
  );
}
