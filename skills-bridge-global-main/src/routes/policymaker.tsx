import { createFileRoute } from "@tanstack/react-router";
import { useActiveCountry } from "@/hooks/useCountry";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/policymaker")({
  head: () => ({
    meta: [
      { title: "Policymaker view · UNMAPPED Skills Bridge" },
      {
        name: "description",
        content:
          "Aggregate labor-market signals for the active country: informal employment, youth NEET, sector composition, digital readiness.",
      },
      { property: "og:title", content: "Policymaker view · UNMAPPED" },
      {
        property: "og:description",
        content:
          "Aggregate signals view for program officers and policymakers — the same data the youth view uses, framed for decisions.",
      },
    ],
  }),
  component: PolicymakerPage,
});

function PolicymakerPage() {
  const { config } = useActiveCountry();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8">
        <p className="text-xs font-medium uppercase tracking-wide text-primary">
          Policymaker view
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
          {config.flag} {config.country} — aggregate signals
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Same datasets the youth view uses, surfaced for program officers, training
          providers and ministry analysts. Every value carries its source and year.
        </p>
      </div>

      <section>
        <h2 className="text-lg font-semibold tracking-tight">Labor-market structure</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {config.laborSignals.map((s) => (
            <Card key={s.labelKey} className="p-5">
              <p className="text-xs text-muted-foreground">{s.labelKey}</p>
              <p className="mt-1 text-3xl font-bold tracking-tight">{s.value}</p>
              <p className="mt-2 text-sm text-muted-foreground">{s.interpretation}</p>
              <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-[11px] uppercase tracking-wide text-muted-foreground">
                <span>{s.source}</span>
                <span>{s.year}</span>
              </div>
              {s.sourceUrl && (
                <a
                  href={s.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-block text-xs text-primary hover:underline"
                >
                  View dataset →
                </a>
              )}
            </Card>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold tracking-tight">Opportunity types surfaced</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          The pathway labels the youth-side recommendations draw from for {config.country}.
          Editable per country in JSON config.
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {config.opportunityTypes.map((o) => (
            <Card key={o.key} className="p-4">
              <Badge variant="secondary" className="font-normal">
                {o.label}
              </Badge>
              <p className="mt-2 text-sm text-muted-foreground">{o.description}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold tracking-tight">2025–2035 outlook</h2>
        <Card className="mt-3 p-5">
          <p className="text-sm leading-relaxed">{config.trajectoryNote}</p>
          <p className="mt-3 text-xs text-muted-foreground">
            Framed against Wittgenstein Centre education projections and World Bank Human Capital Index trajectories.
          </p>
        </Card>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold tracking-tight">Automation calibration matrix</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Multipliers applied to Frey-Osborne (US-derived) probabilities to reflect{" "}
          {config.country}'s informal-economy task composition.
        </p>
        <div className="mt-3 overflow-hidden rounded-lg border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-2 text-left font-medium">ISCO Major Group</th>
                <th className="px-4 py-2 text-right font-medium">Calibration ×</th>
                <th className="px-4 py-2 text-left font-medium">Effect</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(config.automationCalibration)
                .sort(([a], [b]) => Number(a) - Number(b))
                .map(([group, mult]) => (
                  <tr key={group} className="border-t border-border">
                    <td className="px-4 py-2">Group {group}</td>
                    <td className="px-4 py-2 text-right font-mono">{mult.toFixed(2)}×</td>
                    <td className="px-4 py-2 text-muted-foreground">
                      {mult > 1
                        ? "Higher local risk than US baseline"
                        : mult < 1
                          ? "Lower local risk than US baseline"
                          : "Same as US baseline"}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
