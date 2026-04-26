import { CountryConfig, AutomationData, AutomationOccupation } from "./types";

// Static imports ensure files are bundled correctly on Vercel
import nigeriaConfig from "../configs/nigeria.json";
import indiaConfig from "../configs/india.json";
import automationRaw from "../data/automation.json";

const CONFIGS: Record<string, CountryConfig> = {
  nigeria: nigeriaConfig as CountryConfig,
  india: indiaConfig as CountryConfig,
};

const AUTOMATION_DATA: AutomationData = automationRaw as AutomationData;

export function loadConfig(countryId: string): CountryConfig {
  const config = CONFIGS[countryId];
  if (!config) throw new Error(`Unknown country: ${countryId}`);
  return config;
}

export function loadAutomationData(): AutomationData {
  return AUTOMATION_DATA;
}

export function availableCountries(): string[] {
  return Object.keys(CONFIGS);
}

export function findBestAutomationMatch(
  occupationHint: string,
  automationData: AutomationData
): AutomationOccupation | null {
  const hint = occupationHint.toLowerCase();
  const words = hint
    .split(/[\s,/\-&]+/)
    .filter((w) => w.length > 3);

  let bestMatch: AutomationOccupation | null = null;
  let bestScore = 0;

  for (const occ of automationData.occupations) {
    let score = 0;

    if (occ.title.toLowerCase().includes(hint)) score += 10;
    if (hint.includes(occ.title.toLowerCase())) score += 8;

    for (const kw of occ.keywords) {
      if (hint.includes(kw.toLowerCase())) score += 3;
    }

    for (const word of words) {
      if (occ.title.toLowerCase().includes(word)) score += 1;
      for (const kw of occ.keywords) {
        if (kw.toLowerCase().includes(word)) score += 1;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestMatch = occ;
    }
  }

  return bestScore > 0 ? bestMatch : automationData.occupations[0];
}

export function getRiskBand(
  probability: number,
  automationData: AutomationData
): { label: string; color: string } {
  const bands = automationData.risk_bands;
  if (probability <= bands.very_low.max) return { label: bands.very_low.label, color: bands.very_low.color };
  if (probability <= bands.medium.max) return { label: bands.medium.label, color: bands.medium.color };
  if (probability <= bands.high.max) return { label: bands.high.label, color: bands.high.color };
  return { label: bands.very_high.label, color: bands.very_high.color };
}
