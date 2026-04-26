import { createFileRoute } from "@tanstack/react-router";
import { useActiveCountry } from "@/hooks/useCountry";
import { COUNTRY_LIST } from "@/configs";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/infrastructure")({
  head: () => ({
    meta: [
      { title: "Infrastructure · UNMAPPED Skills Bridge" },
      {
        name: "description",
        content:
          "The raw country configuration that drives UNMAPPED. Adding a new country means adding a new JSON file — no code changes.",
      },
      { property: "og:title", content: "Infrastructure · UNMAPPED" },
      {
        property: "og:description",
        content: "Protocol, not product. See the raw JSON that swaps when you toggle countries.",
      },
    ],
  }),
  component: InfrastructurePage,
});

function InfrastructurePage() {
  const { config } = useActiveCountry();

  // Strip the i18n bag for the visible JSON to keep it readable; show it separately.
  const { i18n, ...rest } = config;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8">
        <p className="text-xs font-medium uppercase tracking-wide text-primary">
          Infrastructure, not just an app
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
          The configuration is the system.
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          UNMAPPED is a protocol. A country's labor signals, education taxonomy, automation
          calibration, opportunity types and UI strings all live in a single JSON config.
          Add a new country = add a new file. No code edits.
        </p>
      </div>

      <Card className="p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-base font-semibold">
            Active config: <span className="font-mono">{config.code}.ts</span>
          </h2>
          <p className="text-xs text-muted-foreground">
            {config.flag} {config.country} · {config.contextLabel}
          </p>
        </div>
        <pre className="mt-4 max-h-[420px] overflow-auto rounded-md bg-foreground/95 p-4 text-xs leading-relaxed text-background">
{JSON.stringify(rest, null, 2)}
        </pre>
      </Card>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h3 className="text-sm font-semibold">UI string dictionary</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            The label keys that swap when the country changes. Hindi, Twi, Pidgin or any
            script can be added by editing this dictionary alone.
          </p>
          <pre className="mt-3 max-h-72 overflow-auto rounded-md bg-muted/40 p-3 text-xs">
{JSON.stringify(i18n, null, 2)}
          </pre>
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-semibold">Currently shipped configs</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {COUNTRY_LIST.map((c) => (
              <li key={c.code} className="flex items-center justify-between gap-2 rounded-md border border-border bg-card p-2.5">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{c.flag}</span>
                  <span className="font-medium">{c.country}</span>
                </div>
                <span className="text-xs text-muted-foreground">{c.contextLabel}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-muted-foreground">
            To add Bangladesh, Kenya or Indonesia: drop a new <code className="font-mono">{`{code}.ts`}</code> file
            into <code className="font-mono">src/configs/</code>, register it in{" "}
            <code className="font-mono">index.ts</code>, ship.
          </p>
        </Card>
      </div>
    </div>
  );
}
