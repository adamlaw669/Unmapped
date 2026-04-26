/**
 * Custom country config store.
 *
 * Custom configs are persisted in the browser's localStorage so a policymaker
 * or country team can drop in their own JSON / use the form builder without
 * needing a backend account. Configs are user-specific (this device) by default;
 * the share-via-URL flow base64-encodes the JSON for cross-device hand-off.
 *
 * SSR-safe: every accessor checks for `window` first.
 */
import { useEffect, useState, useSyncExternalStore } from "react";
import { countryConfigSchema } from "@/configs/schema";
import type { CountryConfig } from "@/configs/types";

const STORAGE_KEY = "unmapped:custom-countries:v1";

type Listener = () => void;
const listeners = new Set<Listener>();

/**
 * Cached snapshot for useSyncExternalStore.
 *
 * useSyncExternalStore requires that getSnapshot() return a stable reference
 * unless the underlying data actually changed — otherwise React enters an
 * infinite render loop. We cache by the raw JSON string from localStorage so
 * the array identity only changes when the stored value changes.
 */
let cachedRawJson: string | null = null;
let cachedList: CountryConfig[] = [];

function parseRaw(raw: string | null): CountryConfig[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid: CountryConfig[] = [];
    for (const candidate of parsed) {
      const result = countryConfigSchema.safeParse(candidate);
      if (result.success) {
        valid.push({ ...result.data, isCustom: true });
      }
    }
    return valid;
  } catch {
    return [];
  }
}

function readFromStorage(): CountryConfig[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw === cachedRawJson) return cachedList;
  cachedRawJson = raw;
  cachedList = parseRaw(raw);
  return cachedList;
}

function writeToStorage(list: CountryConfig[]) {
  if (typeof window === "undefined") return;
  const json = JSON.stringify(list);
  window.localStorage.setItem(STORAGE_KEY, json);
  // Update cache eagerly so subsequent reads in the same tick are stable.
  cachedRawJson = json;
  cachedList = list.map((c) => ({ ...c, isCustom: true }));
  for (const l of listeners) l();
}


/* ─────────────────────────────────────────────────────────────────────────
 * Public store API
 * ────────────────────────────────────────────────────────────────────── */

export function getCustomCountries(): CountryConfig[] {
  return readFromStorage();
}

export function getCustomCountry(code: string): CountryConfig | undefined {
  return readFromStorage().find((c) => c.code === code);
}

/** Add or replace a custom country (matched by code). */
export function upsertCustomCountry(config: CountryConfig): void {
  const tagged: CountryConfig = { ...config, isCustom: true };
  const list = readFromStorage();
  const idx = list.findIndex((c) => c.code === tagged.code);
  if (idx >= 0) list[idx] = tagged;
  else list.push(tagged);
  writeToStorage(list);
}

export function removeCustomCountry(code: string): void {
  const list = readFromStorage().filter((c) => c.code !== code);
  writeToStorage(list);
}

/* ─────────────────────────────────────────────────────────────────────────
 * React hooks
 * ────────────────────────────────────────────────────────────────────── */

function subscribe(callback: Listener): () => void {
  listeners.add(callback);
  // Also reflect changes from other tabs.
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback();
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(callback);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

const EMPTY: CountryConfig[] = [];

/** Reactive list of custom countries. SSR returns an empty array. */
export function useCustomCountries(): CountryConfig[] {
  // useSyncExternalStore handles SSR (returns server snapshot first).
  // We hydrate from localStorage on the client only.
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const list = useSyncExternalStore(
    subscribe,
    () => readFromStorage(),
    () => EMPTY,
  );
  return hydrated ? list : EMPTY;
}
