import { createFileRoute, Link } from "@tanstack/react-router";
import { useActiveCountry } from "@/hooks/useCountry";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "UNMAPPED · Skills Bridge — Closing the distance for unmapped youth" },
      {
        name: "description",
        content:
          "An open, localizable infrastructure layer that turns informal skills into a portable profile and an honest AI-readiness assessment. Built for World Bank Youth Summit × Hack-Nation 2026.",
      },
      { property: "og:title", content: "UNMAPPED · Skills Bridge" },
      {
        property: "og:description",
        content:
          "Real Frey-Osborne data, real ILO/World Bank signals, live country toggle. The infrastructure for unmapped youth.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { code, config } = useActiveCountry();

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-border bg-gradient-to-b from-primary/5 via-background to-background">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            World Bank Youth Summit × Hack-Nation 2026 · Challenge 05
          </p>
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl">
            Closing the distance between real skills and real opportunity.
          </h1>
          <p className="mt-6 max-w-2xl text-base text-muted-foreground sm:text-lg">
            UNMAPPED is a configurable infrastructure layer that turns a young person's
            informal skills into a portable, explainable profile — and an honest assessment
            of how AI is reshaping their work. Localizable for any country, grounded in
            real World Bank, ILO and Frey-Osborne data.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to="/profile"
              search={(prev: Record<string, unknown>) => ({ ...prev, country: code })}
              className="inline-flex items-center justify-center rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Try as {config.persona.name} →
            </Link>
            <Link
              to="/infrastructure"
              search={(prev: Record<string, unknown>) => ({ ...prev, country: code })}
              className="inline-flex items-center justify-center rounded-md border border-border bg-background px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              See the infrastructure
            </Link>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Currently configured for {config.flag} <strong className="text-foreground">{config.country}</strong> — {config.contextLabel}. Switch context anywhere using the toggle in the header.
          </p>
        </div>
      </section>

      {/* Meet Amara */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1fr_1.4fr] md:items-start">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Meet Amara.</h2>
            <p className="mt-3 text-sm text-muted-foreground">
              From the World Bank challenge brief.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-6 text-card-foreground shadow-sm">
            <p className="text-base leading-relaxed">
              She is 22, lives outside Accra, and holds a secondary school certificate. She
              speaks three languages, has been running a phone repair business since she
              was 17, and taught herself basic coding from YouTube videos on a shared
              mobile connection.
            </p>
            <p className="mt-4 text-base leading-relaxed">
              By any reasonable measure, Amara has skills. But no employer in her city
              knows she exists. No training program has assessed what she already knows. No
              labor-market system has a record of her.
            </p>
            <p className="mt-4 text-base font-medium">
              To the formal economy, Amara is unmapped. She is not the exception — she is
              the rule.
            </p>
          </div>
        </div>
      </section>

      {/* Three failures */}
      <section className="border-y border-border bg-muted/30">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-2xl font-semibold tracking-tight">Three structural failures.</h2>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            No existing tool addresses all three at once. UNMAPPED tackles the first two
            with depth, and surfaces the data the third one needs.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              {
                tag: "Broken signals",
                body: "A secondary-school certificate tells employers almost nothing. Informal skills are invisible to formal systems.",
              },
              {
                tag: "AI disruption without readiness",
                body: "Routine and manual work — disproportionately held by young LMIC workers — faces the highest disruption risk.",
              },
              {
                tag: "No matching infrastructure",
                body: "Where skills and jobs co-exist, the connective tissue is missing. Informal networks systematically exclude the most vulnerable.",
              },
            ].map((f) => (
              <Card key={f.tag} className="p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                  {f.tag}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {f.body}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* What we built */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="text-2xl font-semibold tracking-tight">What this prototype does.</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <Card className="p-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">
              Module 01 — Skills Signal Engine
            </p>
            <h3 className="mt-2 text-lg font-semibold">A profile Amara can read and own.</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Free-text informal background → portable, ISCO-08-grounded profile.
              Plain-language explanation in the country's official language. No jargon, no black box.
            </p>
          </Card>
          <Card className="p-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">
              Module 02 — AI Readiness & Displacement Risk Lens
            </p>
            <h3 className="mt-2 text-lg font-semibold">Honest about which jobs are at risk.</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Real Frey-Osborne probabilities, calibrated per country for informal-economy
              task mix. Durable skills + adjacent resilient skills + 2025–2035 trajectory.
            </p>
          </Card>
        </div>
        <div className="mt-6 rounded-lg border border-dashed border-border bg-muted/30 p-5 text-sm">
          <p className="font-medium text-foreground">Country-agnostic by design.</p>
          <p className="mt-1 text-muted-foreground">
            Switching from {config.flag} {config.country} to another context reloads JSON
            config — education taxonomy, labor signals, automation calibration and UI
            language all change. No code edits. See it on the{" "}
            <Link
              to="/infrastructure"
              search={(prev: Record<string, unknown>) => ({ ...prev, country: code })}
              className="font-medium text-primary underline-offset-2 hover:underline"
            >
              Infrastructure page
            </Link>
            .
          </p>
        </div>
      </section>
    </div>
  );
}
