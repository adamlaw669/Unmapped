export interface LaborSignal {
  id: string;
  label: string;
  value: string;
  source: string;
  note: string;
  context?: string;
}

export interface WittgensteinProjection {
  period: string;
  region: string;
  findings: string[];
  source: string;
}

export interface GrowthSector {
  sector: string;
  signal: string;
  source: string;
}

export interface AmaraExample {
  education: string;
  languages: string;
  experience: string;
  skills: string;
}

export interface CountryConfig {
  id: string;
  name: string;
  flag: string;
  context: string;
  description: string;
  language_hint: string;
  automation_calibration: number;
  calibration_note: string;
  education_levels: string[];
  credential_map: Record<string, string>;
  labor_signals: LaborSignal[];
  wittgenstein_projection: WittgensteinProjection;
  opportunity_types: string[];
  top_growth_sectors: GrowthSector[];
  amara_example: AmaraExample;
}

export interface AutomationOccupation {
  title: string;
  isco_group: string;
  isco_label: string;
  probability: number;
  keywords: string[];
}

export interface AutomationData {
  source: string;
  note: string;
  risk_bands: Record<string, { max: number; label: string; color: string }>;
  occupations: AutomationOccupation[];
}

export interface SkillsProfile {
  isco_major_group_code: string;
  isco_major_group_name: string;
  profile_title: string;
  skill_level: string;
  skill_level_description: string;
  transferable_skills: string[];
  demonstrated_competencies: string[];
  closest_occupation_match: string;
  explanation: string;
  durable_skills: string[];
  adjacent_opportunities: string[];
  honest_note: string;
}

export interface RiskAssessment {
  matched_occupation: string;
  base_probability: number;
  calibrated_probability: number;
  calibration_factor: number;
  risk_band: string;
  risk_color: string;
  risk_percent: number;
  isco_group: string;
  isco_label: string;
  calibration_note: string;
}

export interface AnalyzeRequest {
  education: string;
  languages: string;
  experience: string;
  skills: string;
  country: string;
}

export interface AnalyzeResponse {
  profile: SkillsProfile;
  risk: RiskAssessment;
  config: CountryConfig;
  timestamp: string;
}
