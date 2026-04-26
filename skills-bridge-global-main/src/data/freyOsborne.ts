/**
 * Frey & Osborne (2013) "The Future of Employment: How Susceptible Are Jobs to Computerisation?"
 *
 * THE FULL 702-OCCUPATION DATASET, parsed at build time from the original
 * Oxford Martin paper appendix (Table A1, pp. 57–72).
 *
 * Source: https://oms-www.files.svdcdn.com/production/downloads/academic/The_Future_of_Employment.pdf
 *
 * Each occupation is identified by its US Bureau of Labor Statistics SOC-2010 code.
 * We bundle a SOC-major-group → ISCO-08-major-group crosswalk derived from the
 * BLS/ILO published mapping so we can operate against ISCO (the international
 * standard) while preserving the authors' published probabilities verbatim.
 *
 * Country-context calibration is applied separately via per-country JSON configs.
 */
import rawCsv from "./raw/frey_osborne_702.csv?raw";

export interface FreyOsborneRow {
  /** Rank 1-702 in the original paper (low = least automatable) */
  rank: number;
  /** Authors' published probability of computerisation (0-1) */
  probability: number;
  /** US SOC-2010 occupation code (e.g. "29-1125") */
  socCode: string;
  /** Occupation label as printed in the appendix */
  occupation: string;
  /** Best-fit ISCO-08 major group (1-9), derived from SOC major group */
  iscoMajorGroup: number;
  /** Tokenised lowercase occupation for keyword matching */
  tokens: string[];
}

/* ─────────────────────────────────────────────────────────────────────────
 * SOC-2010 major group → ISCO-08 major group crosswalk
 *
 * Derived from the BLS / ILO published correspondence. Where a SOC group
 * spans more than one ISCO group, we pick the dominant one for the
 * majority of titles in that SOC group.
 * Reference: https://www.bls.gov/soc/soccrosswalks.htm
 * ────────────────────────────────────────────────────────────────────── */
const SOC_TO_ISCO: Record<string, number> = {
  "11": 1, // Management
  "13": 2, // Business and Financial Operations → professionals
  "15": 2, // Computer and Mathematical
  "17": 2, // Architecture and Engineering
  "19": 2, // Life, Physical, and Social Science
  "21": 2, // Community and Social Service
  "23": 2, // Legal
  "25": 2, // Education, Training, and Library
  "27": 2, // Arts, Design, Entertainment, Sports, and Media
  "29": 2, // Healthcare Practitioners and Technical
  "31": 3, // Healthcare Support → associate professionals
  "33": 5, // Protective Service
  "35": 5, // Food Preparation and Serving Related
  "37": 9, // Building and Grounds Cleaning and Maintenance
  "39": 5, // Personal Care and Service
  "41": 5, // Sales and Related
  "43": 4, // Office and Administrative Support → clerical
  "45": 6, // Farming, Fishing, and Forestry
  "47": 7, // Construction and Extraction → craft & related trades
  "49": 7, // Installation, Maintenance, and Repair → craft & related trades
  "51": 8, // Production → plant and machine operators
  "53": 8, // Transportation and Material Moving
};

/** Stop-words removed from occupation titles before tokenising. */
const STOP_WORDS = new Set([
  "and",
  "of",
  "the",
  "a",
  "an",
  "or",
  "in",
  "to",
  "for",
  "with",
  "all",
  "other",
  "first-line",
  "supervisors",
  "except",
  "including",
  "etc",
  "etc.",
]);

function tokenise(label: string): string[] {
  return label
    .toLowerCase()
    .replace(/[(),./'"&]/g, " ")
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 3 && !STOP_WORDS.has(t));
}

/* ─────────────────────────────────────────────────────────────────────────
 * Build-time CSV parse (Vite's `?raw` import inlines the file).
 * ────────────────────────────────────────────────────────────────────── */
function parseCsv(text: string): FreyOsborneRow[] {
  const rows: FreyOsborneRow[] = [];
  const lines = text.split(/\r?\n/);
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    // Minimal CSV parse: handle quoted occupation field that may contain commas.
    const cols: string[] = [];
    let cur = "";
    let inQ = false;
    for (let j = 0; j < line.length; j++) {
      const ch = line[j];
      if (ch === '"') {
        inQ = !inQ;
        continue;
      }
      if (ch === "," && !inQ) {
        cols.push(cur);
        cur = "";
        continue;
      }
      cur += ch;
    }
    cols.push(cur);
    if (cols.length < 5) continue;
    const [rank, probability, , socCode, occupation] = cols;
    const socMajor = socCode.slice(0, 2);
    const iscoMajorGroup = SOC_TO_ISCO[socMajor] ?? 9;
    rows.push({
      rank: Number(rank),
      probability: Number(probability),
      socCode,
      occupation: occupation.replace(/^"|"$/g, "").trim(),
      iscoMajorGroup,
      tokens: tokenise(occupation),
    });
  }
  return rows;
}

export const FREY_OSBORNE_DATA: FreyOsborneRow[] = parseCsv(rawCsv);

/* ─────────────────────────────────────────────────────────────────────────
 * Aggregate stats by ISCO major group.
 * ────────────────────────────────────────────────────────────────────── */
export interface IscoGroupStats {
  iscoMajorGroup: number;
  /** Number of US SOC occupations that fall in this ISCO group */
  occupationCount: number;
  /** Mean Frey-Osborne probability across the group */
  meanProbability: number;
  /** Median */
  medianProbability: number;
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

export const ISCO_GROUP_STATS: IscoGroupStats[] = (() => {
  const buckets = new Map<number, number[]>();
  for (const row of FREY_OSBORNE_DATA) {
    const arr = buckets.get(row.iscoMajorGroup) ?? [];
    arr.push(row.probability);
    buckets.set(row.iscoMajorGroup, arr);
  }
  return Array.from(buckets.entries())
    .map(([group, probs]) => ({
      iscoMajorGroup: group,
      occupationCount: probs.length,
      meanProbability: probs.reduce((a, b) => a + b, 0) / probs.length,
      medianProbability: median(probs),
    }))
    .sort((a, b) => a.iscoMajorGroup - b.iscoMajorGroup);
})();

/* ─────────────────────────────────────────────────────────────────────────
 * Matching: combine ISCO-group filter + token overlap on occupation labels.
 * ────────────────────────────────────────────────────────────────────── */
export interface MatchResult {
  /** Mean of the matched rows' probabilities */
  probability: number;
  /** Best-matching rows (sorted by token-overlap score, then closeness to group) */
  matched: Array<FreyOsborneRow & { score: number }>;
  /** What we actually matched on, for transparency */
  strategy: "token" | "isco-group" | "global-fallback";
}

export function matchAutomationRisk(
  iscoMajorGroup: number,
  occupations: string[],
): MatchResult {
  const queryTokens = new Set(
    occupations.flatMap((o) => tokenise(o)),
  );

  if (queryTokens.size > 0) {
    // Score every row by token overlap with query, prefer same ISCO group.
    const scored = FREY_OSBORNE_DATA.map((row) => {
      let overlap = 0;
      for (const tok of row.tokens) {
        if (queryTokens.has(tok)) overlap += 1;
      }
      const groupBonus = row.iscoMajorGroup === iscoMajorGroup ? 0.5 : 0;
      return { ...row, score: overlap + groupBonus };
    })
      .filter((r) => r.score >= 1.5) // require at least one token + group bonus, OR 2 tokens
      .sort((a, b) => b.score - a.score)
      .slice(0, 8);

    if (scored.length > 0) {
      return {
        probability:
          scored.reduce((sum, r) => sum + r.probability, 0) / scored.length,
        matched: scored,
        strategy: "token",
      };
    }
  }

  // Fallback: average of all rows in the same ISCO major group.
  const groupRows = FREY_OSBORNE_DATA.filter(
    (r) => r.iscoMajorGroup === iscoMajorGroup,
  );
  if (groupRows.length > 0) {
    return {
      probability:
        groupRows.reduce((sum, r) => sum + r.probability, 0) / groupRows.length,
      matched: groupRows.slice(0, 8).map((r) => ({ ...r, score: 0 })),
      strategy: "isco-group",
    };
  }

  // Final fallback: global average (should never hit; kept for safety).
  return {
    probability:
      FREY_OSBORNE_DATA.reduce((s, r) => s + r.probability, 0) /
      FREY_OSBORNE_DATA.length,
    matched: [],
    strategy: "global-fallback",
  };
}

/** Total occupation count — handy for the "we used real data" footer. */
export const FREY_OSBORNE_OCCUPATION_COUNT = FREY_OSBORNE_DATA.length;
