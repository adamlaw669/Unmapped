import { useSearch, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { getCountryConfig, BUNDLED_COUNTRY_LIST, type CountryCode, type CountryConfig } from "@/configs";
import { useCustomCountries } from "@/store/customCountries";

export function useActiveCountry() {
  const search = useSearch({ strict: false }) as { country?: CountryCode };
  const code: CountryCode = search.country ?? "gh";
  // Re-render when localStorage changes so a freshly added custom country
  // resolves immediately. We resolve via getCountryConfig (which reads
  // localStorage) but force re-evaluation by depending on the custom list.
  const customs = useCustomCountries();
  const [config, setConfig] = useState<CountryConfig>(() => getCountryConfig(code));
  useEffect(() => {
    setConfig(getCountryConfig(code));
  }, [code, customs]);
  return { code, config };
}

export function useT() {
  const { config } = useActiveCountry();
  return (key: string, fallback?: string) => config.i18n[key] ?? fallback ?? key;
}

export function useSetCountry() {
  const navigate = useNavigate();
  return (next: CountryCode) => {
    navigate({
      to: ".",
      search: (prev: Record<string, unknown>) => ({ ...prev, country: next }),
    });
  };
}

/** All countries available in the picker (bundled + user-added). */
export function useAllCountries(): CountryConfig[] {
  const customs = useCustomCountries();
  return [...BUNDLED_COUNTRY_LIST, ...customs];
}
