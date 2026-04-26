import type { CountryCode, CountryConfig } from "./types";
import ng from "./ng";
import gh from "./gh";
import inConfig from "./in";
import { countryConfigSchema } from "./schema";

/* Bundled (built-in) configs that ship with the app. */
export const BUNDLED_COUNTRY_CONFIGS: Record<string, CountryConfig> = {
  ng,
  gh,
  in: inConfig,
};

export const BUNDLED_COUNTRY_LIST: CountryConfig[] = [gh, ng, inConfig];

/** Backwards-compat aliases used by older imports. */
export const COUNTRY_CONFIGS = BUNDLED_COUNTRY_CONFIGS;
export const COUNTRY_LIST = BUNDLED_COUNTRY_LIST;

export const DEFAULT_COUNTRY: CountryCode = "gh";

const CUSTOM_STORAGE_KEY = "unmapped:custom-countries:v1";

/**
 * Direct, sync lookup against the localStorage store. Kept inline (not imported
 * from @/store/customCountries) so this module has no client/server seam and
 * stays ESM-pure for Vite.
 */
function readCustomFromStorage(code: string): CountryConfig | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const raw = window.localStorage.getItem(CUSTOM_STORAGE_KEY);
    if (!raw) return undefined;
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return undefined;
    const hit = arr.find(
      (c: { code?: string }) => c && typeof c === "object" && c.code === code,
    );
    if (!hit) return undefined;
    const result = countryConfigSchema.safeParse(hit);
    if (!result.success) return undefined;
    return { ...result.data, isCustom: true };
  } catch {
    return undefined;
  }
}

/**
 * Look up a country config by code. Bundled configs win; otherwise we look in
 * the browser localStorage store (custom configs added via /add-country).
 * Falls back to the default bundled country if nothing matches.
 */
export function getCountryConfig(code: CountryCode): CountryConfig {
  const bundled = BUNDLED_COUNTRY_CONFIGS[code];
  if (bundled) return bundled;
  const custom = readCustomFromStorage(code);
  if (custom) return custom;
  return BUNDLED_COUNTRY_CONFIGS[DEFAULT_COUNTRY];
}

export type { CountryCode, CountryConfig };
