import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import {
  loadConfig,
  loadAutomationData,
  findBestAutomationMatch,
  getRiskBand,
} from "@/lib/config-loader";
import { AnalyzeRequest, AnalyzeResponse, SkillsProfile } from "@/lib/types";

const client = new Anthropic();

const SYSTEM_PROMPT = `You are an expert LMIC skills infrastructure analyst for the World Bank UNMAPPED project.

Your task: analyze a young person's informal background and map it to a portable, human-readable skills profile grounded in ISCO-08 principles.

Output ONLY valid JSON — no markdown, no commentary — with EXACTLY this structure:
{
  "isco_major_group_code": "7",
  "isco_major_group_name": "Craft and Related Trades Workers",
  "profile_title": "Mobile Electronics Technician & Self-taught Digital Learner",
  "skill_level": "ISCO Skill Level 2",
  "skill_level_description": "Tasks performed are mainly routine and may require initiative and judgment. Corresponds roughly to upper secondary or post-secondary non-tertiary education.",
  "transferable_skills": [
    "Hardware fault diagnosis and component-level repair",
    "Customer service and dispute resolution",
    "Self-directed learning from digital resources",
    "Business record-keeping and stock management",
    "Multilingual client communication"
  ],
  "demonstrated_competencies": [
    "5+ years of independent service business operation",
    "Unsupervised device diagnostics and repair across multiple hardware types",
    "Self-taught programming fundamentals via online resources",
    "Supplier negotiation and parts sourcing"
  ],
  "closest_occupation_match": "Phone / Mobile Repair Technician",
  "explanation": "Your skills are real, portable, and valued. Running a repair business for five years has taught you technical troubleshooting, client management, and self-taught digital skills that go far beyond a single job title. These transfer across borders and sectors.",
  "durable_skills": [
    "Physical device repair and hands-on diagnostics",
    "Customer relationship management",
    "Self-directed learning ability",
    "Multilingual communication"
  ],
  "adjacent_opportunities": [
    "Solar panel installation technician (growing fast, similar skill base)",
    "IT support and device management for schools / NGOs",
    "Digital literacy trainer in community settings",
    "E-commerce / WhatsApp Business operator"
  ],
  "honest_note": "This profile is a starting point — it reflects what you've described and will improve with more detail about specific repairs done, tools used, and customer volume."
}

Rules:
- closest_occupation_match MUST be a real occupation type (repair tech, agricultural worker, teacher, etc.) — it is used to look up automation risk data
- Explanation must be written directly to the person: second person, plain language, respectful and affirming
- Be HONEST about skill level — do not over-inflate
- transferable_skills and demonstrated_competencies must be grounded in what the person actually described
- durable_skills are things automation will struggle to replace in LMIC contexts: physical presence, human judgment, relationship skills, creative adaptation
- adjacent_opportunities must be realistic for their country context, not aspirational tech-bro suggestions`;

export async function POST(req: NextRequest) {
  try {
    const body: AnalyzeRequest = await req.json();
    const { education, languages, experience, skills, country } = body;

    if (!education || !experience || !country) {
      return NextResponse.json(
        { error: "Missing required fields: education, experience, country" },
        { status: 400 }
      );
    }

    // Load country config and automation data
    const config = loadConfig(country);
    const automationData = loadAutomationData();

    // Build user message
    const userMessage = `Country context: ${config.name} — ${config.context}

Education: ${education}
Languages spoken: ${languages || "Not specified"}
Informal work experience:
${experience}

Self-taught or demonstrated skills:
${skills || "Not specified"}

Map this to a portable ISCO-08-based skills profile for this person.`;

    // Call Claude
    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1200,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userMessage }],
    });

    const rawText =
      message.content[0].type === "text" ? message.content[0].text : "";

    // Parse JSON from response
    let profile: SkillsProfile;
    try {
      // Strip any accidental markdown fences
      const cleaned = rawText
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/```\s*$/i, "")
        .trim();
      profile = JSON.parse(cleaned);
    } catch {
      return NextResponse.json(
        { error: "Failed to parse skills profile from AI response", raw: rawText },
        { status: 500 }
      );
    }

    // Match to automation data
    const matchedOccupation = findBestAutomationMatch(
      profile.closest_occupation_match,
      automationData
    );

    const baseProb = matchedOccupation?.probability ?? 0.5;
    const calibrated = Math.min(baseProb * config.automation_calibration, 0.99);
    const { label: riskBand, color: riskColor } = getRiskBand(calibrated, automationData);

    const response: AnalyzeResponse = {
      profile,
      risk: {
        matched_occupation: matchedOccupation?.title ?? profile.closest_occupation_match,
        base_probability: baseProb,
        calibrated_probability: calibrated,
        calibration_factor: config.automation_calibration,
        risk_band: riskBand,
        risk_color: riskColor,
        risk_percent: Math.round(calibrated * 100),
        isco_group: matchedOccupation?.isco_group ?? profile.isco_major_group_code,
        isco_label: matchedOccupation?.isco_label ?? profile.isco_major_group_name,
        calibration_note: config.calibration_note,
      },
      config,
      timestamp: new Date().toISOString(),
    };

    return NextResponse.json(response);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
