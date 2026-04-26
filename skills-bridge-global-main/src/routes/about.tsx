import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About & honest limits · UNMAPPED Skills Bridge" },
      {
        name: "description",
        content:
          "What UNMAPPED does, what it doesn't do, the data sources behind it, and where its limits sit. Honest about what we know and what we don't.",
      },
      { property: "og:title", content: "About & honest limits · UNMAPPED" },
      {
        property: "og:description",
        content:
          "Frey-Osborne, ILOSTAT, World Bank WDI and ISCO-08 — what we use, how we calibrate, and where our prototype stops.",
      },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <p className="text-xs font-medium uppercase tracking-wide text-primary">About</p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
        What this is, and what it isn't.
      </h1>

      <div className="mt-8 space-y-8 text-sm leading-relaxed">
        <section>
          <h2 className="text-lg font-semibold text-foreground">Why we built it</h2>
          <p className="mt-2 text-muted-foreground">
            The World Bank Youth Summit × Hack-Nation challenge brief asks for an open,
            localizable infrastructure layer that closes the distance between a young
            person's real skills and real economic opportunity in the age of AI. UNMAPPED
            is our answer to two of the three modules — Skills Signal Engine and AI
            Readiness & Displacement Risk Lens — with visible econometric signals
            satisfying the third.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">Datasets we use</h2>
          <ul className="mt-2 space-y-2 text-muted-foreground">
            <li>
              <strong className="text-foreground">Frey & Osborne (2013)</strong> — automation
              probabilities by occupation. We bundle a curated subset focused on roles
              prevalent in LMIC informal economies.
            </li>
            <li>
              <strong className="text-foreground">ILO ISCO-08</strong> — the international
              backbone of the portable profile. We use the 9 major groups for the demo
              and explain skill levels in plain language.
            </li>
            <li>
              <strong className="text-foreground">ILOSTAT</strong> — informal employment
              and labor force participation by country.
            </li>
            <li>
              <strong className="text-foreground">World Bank WDI</strong> — youth NEET
              rate, wage & salaried workers share, agricultural employment.
            </li>
            <li>
              <strong className="text-foreground">ITU Digital Development</strong> — mobile
              broadband penetration, used to frame digital-readiness constraints.
            </li>
            <li>
              <strong className="text-foreground">Wittgenstein Centre projections</strong>{" "}
              — used for the 2025–2035 trajectory note framing (we cite, we do not
              reproduce the dataset).
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">How calibration works</h2>
          <p className="mt-2 text-muted-foreground">
            Frey-Osborne probabilities are derived from US occupations. For each ISCO
            major group, each country config provides a multiplier reflecting that
            country's informal-economy task composition (e.g. Indian smallholder agriculture
            faces lower mechanisation pressure than the US baseline; Nigerian elementary
            occupations face higher platform-displacement pressure). The Risk Lens shows
            both the raw probability and the calibrated probability so users can see
            exactly what we adjusted.
          </p>
        </section>

        <Card className="border-amber-500/30 bg-amber-500/5 p-5">
          <h2 className="text-lg font-semibold text-foreground">Honest about limits</h2>
          <ul className="mt-3 list-inside list-disc space-y-2 text-muted-foreground">
            <li>
              The portable profile is <strong className="text-foreground">suggestive, not a credential</strong>.
              An employer or training provider should treat it as a starting point.
            </li>
            <li>
              Frey-Osborne is now over a decade old and US-derived. Our calibration
              multipliers are heuristic, not statistically validated. They make the
              direction of bias transparent rather than hiding it.
            </li>
            <li>
              Econometric values reflect the most recently published year, not real-time.
              A production deployment would wire ILOSTAT and WDI APIs.
            </li>
            <li>
              We intentionally did not build the full Module 03 Opportunity Matching
              engine — instead we surface the real signals the matching layer would need.
            </li>
            <li>
              The LLM mapping uses Lovable AI Gateway (Google Gemini family). Outputs are
              non-deterministic. The downstream Frey-Osborne match is fully deterministic.
            </li>
          </ul>
        </Card>

        <section>
          <h2 className="text-lg font-semibold text-foreground">Stack</h2>
          <p className="mt-2 text-muted-foreground">
            TanStack Start (React 19, SSR-friendly), Tailwind v4, shadcn components,
            Lovable AI Gateway for the structured-output skills mapping. Country
            configs are TypeScript modules implementing a single{" "}
            <code className="font-mono text-xs">CountryConfig</code> contract, loaded at
            build time. No database — everything the demo needs is bundled.
          </p>
        </section>
      </div>
    </div>
  );
}
