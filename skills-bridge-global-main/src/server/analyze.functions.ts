import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getCountryConfig, type CountryCode } from "@/configs";
import { countryConfigSchema } from "@/configs/schema";
import type { CountryConfig } from "@/configs/types";
import { ISCO_MAJOR_GROUPS, getIscoGroup } from "@/data/isco";
import { matchAutomationRisk } from "@/data/freyOsborne";

/* ────────────────────────────────────────────────────────────────────────── */
/* Input + output shapes                                                       */
/* ────────────────────────────────────────────────────────────────────────── */

const analyzeInputSchema = z.object({
  /** Country code. Bundled values (ng/gh/in) resolve server-side. */
  country: z.string().min(2).max(8),
  /**
   * Optional inline config payload — used when the country is custom (added in
   * the browser via /add-country). The server validates it independently
   * rather than trusting the browser's localStorage blindly.
   */
  customConfig: countryConfigSchema.optional(),
  education: z.string().min(1).max(200),
  languages: z.string().min(1).max(200),
  informalExperience: z.string().min(10).max(2000),
  competencies: z.string().min(5).max(2000),
});

export interface SkillsProfile {
  iscoMajorGroup: number;
  iscoMajorGroupTitle: string;
  iscoSkillLevel: number;
  profileTitle: string;
  transferableSkills: string[];
  explanation: string;
  suggestedOccupationExamples: string[];
}

export interface RiskAssessment {
  rawProbability: number;
  calibratedProbability: number;
  calibrationFactor: number;
  matchedOccupations: Array<{
    occupation: string;
    socCode: string;
    probability: number;
  }>;
  matchStrategy: "token" | "isco-group" | "global-fallback";
  durableSkills: string[];
  adjacentResilientSkills: Array<{ skill: string; reason: string }>;
  riskNarrative: string;
}

export interface AnalyzeResult {
  profile: SkillsProfile;
  risk: RiskAssessment;
  trajectoryNote: string;
  countryCode: CountryCode;
}

/* ────────────────────────────────────────────────────────────────────────── */
/* LLM tool-calling schemas                                                    */
/* ────────────────────────────────────────────────────────────────────────── */

const PROFILE_TOOL = {
  type: "function" as const,
  function: {
    name: "emit_skills_profile",
    description:
      "Emit a portable, ISCO-08-grounded skills profile for a young person from an LMIC informal context.",
    parameters: {
      type: "object",
      properties: {
        isco_major_group: {
          type: "integer",
          minimum: 1,
          maximum: 9,
          description: "ISCO-08 major group (1-9) that best fits the person's overall profile.",
        },
        profile_title: {
          type: "string",
          description: "Short, human-readable title the user can put on their own profile (e.g. 'Mobile Electronics Repair Technician with Self-Taught Digital Skills').",
        },
        transferable_skills: {
          type: "array",
          items: { type: "string" },
          minItems: 4,
          maxItems: 8,
          description: "Concrete transferable skills, written in plain language the user can read and own.",
        },
        explanation: {
          type: "string",
          description:
            "One paragraph (3-5 sentences) explaining WHY this is the profile, addressed directly to the user (use 'you'). Honest about informal experience. Plain language, written in the user's primary UI language.",
        },
        suggested_occupation_examples: {
          type: "array",
          items: { type: "string" },
          minItems: 3,
          maxItems: 5,
          description: "Specific local occupation labels this profile maps to (e.g. 'phone repair technician', 'electronics shop assistant').",
        },
      },
      required: [
        "isco_major_group",
        "profile_title",
        "transferable_skills",
        "explanation",
        "suggested_occupation_examples",
      ],
      additionalProperties: false,
    },
  },
};

const RISK_TOOL = {
  type: "function" as const,
  function: {
    name: "emit_risk_assessment",
    description:
      "Emit an honest AI displacement risk assessment given the skills profile, the LMIC country context, and the matched Frey-Osborne automation probabilities.",
    parameters: {
      type: "object",
      properties: {
        durable_skills: {
          type: "array",
          items: { type: "string" },
          minItems: 2,
          maxItems: 5,
          description:
            "Skills from the profile that remain durable against automation in this country's informal-economy context.",
        },
        adjacent_resilient_skills: {
          type: "array",
          items: {
            type: "object",
            properties: {
              skill: { type: "string" },
              reason: { type: "string" },
            },
            required: ["skill", "reason"],
            additionalProperties: false,
          },
          minItems: 2,
          maxItems: 4,
          description:
            "Realistic upskilling moves the person could reach within 6-12 months that increase resilience. Each item has a 'skill' and a one-sentence 'reason' why it matters in this country context.",
        },
        risk_narrative: {
          type: "string",
          description:
            "Two short paragraphs, addressed to the user, explaining: (1) which parts of their current work are most exposed to automation in this country context, and (2) what they should focus on. Honest about uncertainty. Plain language.",
        },
      },
      required: ["durable_skills", "adjacent_resilient_skills", "risk_narrative"],
      additionalProperties: false,
    },
  },
};

/* ────────────────────────────────────────────────────────────────────────── */
/* Anthropic API helper                                                        */
/* ────────────────────────────────────────────────────────────────────────── */

type AnthropicTool = {
  type: "function";
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  };
};

async function callAnthropic(args: {
  apiKey: string;
  systemPrompt: string;
  userPrompt: string;
  tool: AnthropicTool;
}) {
  // Convert from OpenAI tool format to Anthropic tool format
  const tool = {
    name: args.tool.function.name,
    description: args.tool.function.description,
    input_schema: args.tool.function.parameters,
  };

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": args.apiKey,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 1500,
      system: args.systemPrompt,
      messages: [{ role: "user", content: args.userPrompt }],
      tools: [tool],
      tool_choice: { type: "tool", name: args.tool.function.name },
    }),
  });

  if (!res.ok) {
    const status = res.status;
    if (status === 429) {
      throw new Error("Rate limited. Please wait a moment and try again.");
    }
    if (status === 401) {
      throw new Error("Invalid API key. Check your ANTHROPIC_API_KEY.");
    }
    const text = await res.text().catch(() => "");
    console.error("Anthropic API error", status, text);
    throw new Error(`Anthropic API error (${status}). Please retry.`);
  }

  const data = await res.json();
  // Anthropic returns content blocks; tool_use block has .input already parsed
  const toolUseBlock = (data?.content as Array<{ type: string; input?: unknown }>)?.find(
    (b) => b.type === "tool_use",
  );
  if (!toolUseBlock?.input) {
    console.error("Unexpected Anthropic response", JSON.stringify(data).slice(0, 500));
    throw new Error("Anthropic API returned no structured output. Please retry.");
  }
  return toolUseBlock.input;
}

/* ────────────────────────────────────────────────────────────────────────── */
/* Main server function                                                        */
/* ────────────────────────────────────────────────────────────────────────── */

export const analyzeSkills = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => analyzeInputSchema.parse(data))
  .handler(async ({ data }): Promise<AnalyzeResult> => {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new Error(
        "ANTHROPIC_API_KEY is not configured. Add it to your .env.local file.",
      );
    }

    // Custom configs come from the client (already re-validated by zod above);
    // bundled codes resolve server-side from src/configs.
    const config: CountryConfig = data.customConfig
      ? { ...data.customConfig, isCustom: true }
      : getCountryConfig(data.country);

    const iscoCatalog = ISCO_MAJOR_GROUPS.map(
      (g) => `${g.code}. ${g.title} (skill level ${g.skillLevel}) — ${g.description}`,
    ).join("\n");

    /* ── Step 1: skills profile ───────────────────────────────────────── */

    const profileSystemPrompt = `You are a labour-market expert mapping informal LMIC skills onto the ISCO-08 international classification, on behalf of the World Bank Youth Summit "UNMAPPED" initiative.

Country context: ${config.country} — ${config.contextLabel}.
Primary user language for the explanation: ${config.languageName}.

You are talking to a young person who has real skills but no formal credential. Your job is to give them a portable profile they can read, understand, and own.

Be honest about informal experience. Focus on transferable skills. Use plain language, no jargon. The explanation MUST be written so the user can read it themselves — no third-person clinical tone.

ISCO-08 major groups to choose from:
${iscoCatalog}

You must call the emit_skills_profile tool. Do not respond in plain text.`;

    const profileUserPrompt = `Person profile:
- Country: ${config.country} (${config.contextLabel})
- Education: ${data.education}
- Languages: ${data.languages}
- Informal experience: ${data.informalExperience}
- Demonstrated competencies: ${data.competencies}

Map this person to an ISCO-08 major group, give them a portable profile title, list their transferable skills, and write a plain-language explanation directly to them in ${config.languageName}.`;

    const profileRaw = await callAnthropic({
      apiKey,
      systemPrompt: profileSystemPrompt,
      userPrompt: profileUserPrompt,
      tool: PROFILE_TOOL,
    });

    const iscoMajorGroup = Math.min(
      9,
      Math.max(1, Number(profileRaw.isco_major_group) || 5),
    );
    const iscoGroup = getIscoGroup(iscoMajorGroup);

    const profile: SkillsProfile = {
      iscoMajorGroup,
      iscoMajorGroupTitle: iscoGroup?.title ?? "Unknown",
      iscoSkillLevel: iscoGroup?.skillLevel ?? 2,
      profileTitle: String(profileRaw.profile_title ?? "Skills profile"),
      transferableSkills: Array.isArray(profileRaw.transferable_skills)
        ? profileRaw.transferable_skills.map(String).slice(0, 8)
        : [],
      explanation: String(profileRaw.explanation ?? ""),
      suggestedOccupationExamples: Array.isArray(
        profileRaw.suggested_occupation_examples,
      )
        ? profileRaw.suggested_occupation_examples.map(String).slice(0, 5)
        : [],
    };

    /* ── Step 2: deterministic Frey-Osborne match + calibration ───────── */

    const { probability: rawProbability, matched, strategy } =
      matchAutomationRisk(
        profile.iscoMajorGroup,
        profile.suggestedOccupationExamples,
      );

    const calibrationFactor =
      config.automationCalibration[String(profile.iscoMajorGroup)] ?? 1.0;
    const calibratedProbability = Math.min(
      1,
      Math.max(0, rawProbability * calibrationFactor),
    );

    /* ── Step 3: LLM-generated risk narrative + adjacent skills ──────── */

    const riskSystemPrompt = `You are a labour-market analyst writing an HONEST, plain-language displacement-risk note for a young informal worker in an LMIC. You are not a hype salesperson; you are not a doomer. You acknowledge uncertainty.

Country context: ${config.country} — ${config.contextLabel}.
Output language: ${config.languageName}.

The user already knows their profile. Your job is to:
1. Pick 2-5 of their transferable skills that stay DURABLE against automation given this country's informal-economy task mix.
2. Suggest 2-4 ADJACENT resilient skills they can realistically reach within 6-12 months (not aspirational).
3. Write a 2-paragraph narrative addressed directly to them.

You must call the emit_risk_assessment tool. Do not respond in plain text.`;

    const riskUserPrompt = `User's portable skills profile:
- ISCO major group: ${profile.iscoMajorGroup} — ${profile.iscoMajorGroupTitle} (skill level ${profile.iscoSkillLevel})
- Profile title: ${profile.profileTitle}
- Transferable skills: ${profile.transferableSkills.join("; ")}
- Suggested occupations: ${profile.suggestedOccupationExamples.join("; ")}

Real automation data (Frey & Osborne 2013, US-derived, full 702-occupation dataset) — matched rows for this profile:
${matched.map((m) => `- [${m.socCode}] ${m.occupation}: ${(m.probability * 100).toFixed(0)}% baseline automation probability`).join("\n")}

Country calibration factor for this ISCO group in ${config.country}: ${calibrationFactor.toFixed(2)}× (informal-economy adjustment).
Final calibrated displacement probability: ${(calibratedProbability * 100).toFixed(0)}%.

Country trajectory note: ${config.trajectoryNote}

Opportunity types this country surfaces: ${config.opportunityTypes.map((o) => o.label).join(", ")}.

Write an honest assessment addressed directly to the user.`;

    const riskRaw = await callAnthropic({
      apiKey,
      systemPrompt: riskSystemPrompt,
      userPrompt: riskUserPrompt,
      tool: RISK_TOOL,
    });

    const risk: RiskAssessment = {
      rawProbability,
      calibratedProbability,
      calibrationFactor,
      matchedOccupations: matched.slice(0, 6).map((m) => ({
        occupation: m.occupation,
        socCode: m.socCode,
        probability: m.probability,
      })),
      matchStrategy: strategy,
      durableSkills: Array.isArray(riskRaw.durable_skills)
        ? riskRaw.durable_skills.map(String).slice(0, 5)
        : [],
      adjacentResilientSkills: Array.isArray(riskRaw.adjacent_resilient_skills)
        ? riskRaw.adjacent_resilient_skills
            .map((x: { skill?: unknown; reason?: unknown }) => ({
              skill: String(x?.skill ?? ""),
              reason: String(x?.reason ?? ""),
            }))
            .filter((x: { skill: string }) => x.skill.length > 0)
            .slice(0, 4)
        : [],
      riskNarrative: String(riskRaw.risk_narrative ?? ""),
    };

    return {
      profile,
      risk,
      trajectoryNote: config.trajectoryNote,
      countryCode: data.country,
    };
  });
