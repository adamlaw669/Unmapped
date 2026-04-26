/**
 * Country configuration shape — the contract that makes UNMAPPED localizable.
 * Adding a new country = adding a new JSON object matching this interface.
 *
 * Bundled countries ship as TS modules under src/configs/. User-added country
 * configs live in localStorage and are loaded by the same code path.
 */

/**
 * Two-letter ISO-style identifier. Bundled values are "ng" | "gh" | "in".
 * Custom uploads use any string the author picks (e.g. "ke", "bd", "id-east").
 */
export type CountryCode = string;

export interface LaborSignal {
  /** Translation key used as label */
  labelKey: string;
  /** The signal value (already formatted, e.g. "92.6%") */
  value: string;
  /** Year of the data point */
  year: number;
  /** Source organisation + dataset */
  source: string;
  /** Optional URL to dataset */
  sourceUrl?: string;
  /** Short interpretation surfaced under the value */
  interpretation: string;
}

export interface EducationLevel {
  /** Local credential name */
  label: string;
  /** ISCED 2011 level (0-8) */
  iscedLevel: number;
}

export interface OpportunityType {
  key: "formal_employment" | "self_employment" | "gig" | "training";
  label: string;
  description: string;
}

export interface CountryConfig {
  code: CountryCode;
  country: string;
  flag: string;
  contextLabel: string;
  /** Primary official language code (BCP-47) */
  languageCode: string;
  languageName: string;
  /** Greeting in the official/local language for the hero */
  localGreeting: string;
  /** Persona used for the "Try as ___" prefill button */
  persona: {
    name: string;
    age: number;
    location: string;
    education: string;
    languages: string;
    informalExperience: string;
    competencies: string;
  };
  /** Education taxonomy specific to this country */
  educationLevels: EducationLevel[];
  /** Visible econometric signals (≥2 required) */
  laborSignals: LaborSignal[];
  /**
   * Per-ISCO-major-group multiplier applied to Frey-Osborne base risk to reflect
   * informal-economy task composition. >1 = higher local risk, <1 = lower.
   */
  automationCalibration: Record<string, number>;
  /** Trajectory note shown under the risk lens (Wittgenstein-style framing) */
  trajectoryNote: string;
  /** Opportunity types this country surfaces (drives risk-lens recommendations) */
  opportunityTypes: OpportunityType[];
  /** UI string overrides — keys reference the i18n dictionary */
  i18n: Record<string, string>;
  /**
   * Preferred YarnGPT voice for spoken prompts (Nigerian-built TTS). Optional;
   * falls back to "Idera". See https://yarngpt.ai for the full voice list.
   */
  voice?: string;
  /** True when the config was added by a user via /add-country (not bundled). */
  isCustom?: boolean;
}
