/**
 * Zod schema for a UNMAPPED country configuration.
 *
 * This is the contract that defines what "adding a country" means. It is shared
 * between:
 *   - the in-app form builder (validates each field as the user fills it)
 *   - the JSON paste/upload flow (validates the whole document)
 *   - the server function (validates a custom config sent in the analyze payload,
 *     so the backend never trusts the browser's localStorage blindly)
 */
import { z } from "zod";

export const educationLevelSchema = z.object({
  label: z.string().min(1).max(120),
  iscedLevel: z.number().int().min(0).max(8),
});

export const laborSignalSchema = z.object({
  labelKey: z.string().min(1).max(120),
  value: z.string().min(1).max(60),
  year: z.number().int().min(1990).max(2100),
  source: z.string().min(1).max(160),
  sourceUrl: z.string().url().max(400).optional().or(z.literal("").transform(() => undefined)),
  interpretation: z.string().min(1).max(400),
});

export const opportunityTypeSchema = z.object({
  key: z.enum(["formal_employment", "self_employment", "gig", "training"]),
  label: z.string().min(1).max(80),
  description: z.string().min(1).max(200),
});

export const personaSchema = z.object({
  name: z.string().min(1).max(60),
  age: z.number().int().min(14).max(35),
  location: z.string().min(1).max(120),
  education: z.string().min(1).max(160),
  languages: z.string().min(1).max(160),
  informalExperience: z.string().min(10).max(1200),
  competencies: z.string().min(5).max(1200),
});

/**
 * Calibration: object whose keys are "1".."9" (ISCO major groups) and values
 * are multipliers in [0.1, 3]. Missing keys default to 1.0 at runtime.
 */
export const automationCalibrationSchema = z
  .record(
    z.string().regex(/^[1-9]$/),
    z.number().min(0.1).max(3),
  )
  .refine((obj) => Object.keys(obj).length >= 1, {
    message: "Provide at least one ISCO group multiplier",
  });

export const countryConfigSchema = z.object({
  code: z
    .string()
    .min(2)
    .max(8)
    .regex(/^[a-z0-9-]+$/, "Lowercase letters, digits and dashes only"),
  country: z.string().min(1).max(80),
  flag: z.string().min(1).max(8),
  contextLabel: z.string().min(1).max(80),
  languageCode: z
    .string()
    .min(2)
    .max(10)
    .regex(/^[a-zA-Z-]+$/, "BCP-47 language code (letters and dashes)"),
  languageName: z.string().min(1).max(80),
  localGreeting: z.string().min(1).max(140),
  persona: personaSchema,
  educationLevels: z.array(educationLevelSchema).min(2).max(12),
  laborSignals: z.array(laborSignalSchema).min(2).max(8),
  automationCalibration: automationCalibrationSchema,
  trajectoryNote: z.string().min(20).max(1200),
  opportunityTypes: z.array(opportunityTypeSchema).min(1).max(6),
  i18n: z.record(z.string(), z.string().min(1).max(400)),
  voice: z.string().min(1).max(40).optional(),
  isCustom: z.boolean().optional(),
});

export type CountryConfigInput = z.input<typeof countryConfigSchema>;
export type CountryConfigParsed = z.output<typeof countryConfigSchema>;
