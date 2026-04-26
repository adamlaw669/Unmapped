import { Link } from "@tanstack/react-router";
import { useActiveCountry } from "@/hooks/useCountry";
import { CountryPicker } from "@/components/CountryPicker";

const NAV_ITEMS: ReadonlyArray<{ to: "/" | "/profile" | "/policymaker" | "/infrastructure" | "/add-country" | "/about"; label: string; exact?: boolean }> = [
  { to: "/", label: "Home", exact: true },
  { to: "/profile", label: "Profile" },
  { to: "/policymaker", label: "Policymaker" },
  { to: "/infrastructure", label: "Infrastructure" },
  { to: "/add-country", label: "Add country" },
  { to: "/about", label: "About" },
];

export function SiteHeader() {
  const { code, config } = useActiveCountry();

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          to="/"
          search={(prev: Record<string, unknown>) => ({ ...prev, country: code })}
          className="flex items-center gap-2 font-semibold tracking-tight"
        >
          <span className="grid h-7 w-7 place-items-center rounded-md bg-primary text-primary-foreground text-xs font-bold">
            U
          </span>
          <span className="text-base">UNMAPPED</span>
          <span className="hidden text-xs font-normal text-muted-foreground sm:inline">
            · Skills Bridge
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              search={(prev: Record<string, unknown>) => ({ ...prev, country: code })}
              activeOptions={item.exact ? { exact: true } : undefined}
              className="rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground data-[status=active]:bg-muted data-[status=active]:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <CountryPicker />
      </div>

      {/* Mobile nav */}
      <nav className="flex items-center gap-1 overflow-x-auto border-t border-border px-2 py-1.5 md:hidden">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            search={(prev: Record<string, unknown>) => ({ ...prev, country: code })}
            activeOptions={item.exact ? { exact: true } : undefined}
            className="whitespace-nowrap rounded-md px-3 py-1 text-xs text-muted-foreground hover:text-foreground data-[status=active]:bg-muted data-[status=active]:text-foreground"
          >
            {item.label}
          </Link>
        ))}
        <span className="ml-auto whitespace-nowrap pr-2 text-xs text-muted-foreground">
          {config.flag} {config.contextLabel}
        </span>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-border bg-muted/30">
      <div className="mx-auto max-w-6xl px-4 py-8 text-xs text-muted-foreground sm:px-6">
        <p className="font-medium text-foreground">
          UNMAPPED · Skills Bridge
        </p>
        <p className="mt-1">
          Built for the World Bank Youth Summit × Hack-Nation Global AI Hackathon 2026, Challenge 05.
        </p>
        <p className="mt-3 max-w-3xl">
          <strong className="text-foreground">Honest about limits:</strong> profiles are suggestive, not credentials.
          Frey-Osborne probabilities are US-derived and locally calibrated using transparent multipliers.
          Econometric values are real, cited, and reflect the most recent published year — not real-time.
        </p>
      </div>
    </footer>
  );
}
