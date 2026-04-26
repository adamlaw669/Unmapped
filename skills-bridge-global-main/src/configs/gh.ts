import type { CountryConfig } from "./types";

const config: CountryConfig = {
  code: "gh",
  country: "Ghana",
  flag: "🇬🇭",
  contextLabel: "Urban Informal Services",
  languageCode: "en",
  languageName: "English (Ghanaian) / Twi",
  localGreeting: "Akwaaba! You are welcome.",
  persona: {
    name: "Amara",
    age: 22,
    location: "Outside Accra",
    education: "Senior High School Certificate (WASSCE)",
    languages: "Twi, English, Ga",
    informalExperience:
      "Running a phone repair business since age 17. Taught myself basic coding from YouTube videos on a shared mobile connection. Sometimes helps friends fix laptops and set up small Facebook shops.",
    competencies:
      "Diagnose and fix common phone faults (screen, battery, charging port). Basic HTML and Python understanding. Customer service. Managing cash and small inventory.",
  },
  educationLevels: [
    { label: "No formal education", iscedLevel: 0 },
    { label: "Primary school", iscedLevel: 1 },
    { label: "Junior High School (JHS)", iscedLevel: 2 },
    { label: "Senior High School Certificate (WASSCE)", iscedLevel: 3 },
    { label: "Diploma / HND", iscedLevel: 5 },
    { label: "Bachelor's degree", iscedLevel: 6 },
    { label: "Postgraduate", iscedLevel: 7 },
  ],
  laborSignals: [
    {
      labelKey: "Informal employment (% non-agric employment)",
      value: "76.6%",
      year: 2022,
      source: "ILOSTAT — Informal employment by sex",
      sourceUrl: "https://ilostat.ilo.org/topics/informality/",
      interpretation:
        "Three in four non-agricultural jobs are informal. Most of Amara's peers will never appear in a payroll database.",
    },
    {
      labelKey: "Youth NEET rate (15–24)",
      value: "21.7%",
      year: 2023,
      source: "World Bank WDI — SL.UEM.NEET.ZS",
      sourceUrl: "https://data.worldbank.org/indicator/SL.UEM.NEET.ZS",
      interpretation:
        "More than 1 in 5 young Ghanaians is not in employment, education or training.",
    },
    {
      labelKey: "Wage & salaried workers (% of employment)",
      value: "26.0%",
      year: 2023,
      source: "World Bank WDI — modeled ILO estimate",
      sourceUrl: "https://data.worldbank.org/indicator/SL.EMP.WORK.ZS",
      interpretation:
        "About a quarter of workers earn a regular wage. The rest run micro-enterprises, family farms or gig work.",
    },
    {
      labelKey: "Mobile broadband subscriptions (per 100)",
      value: "85.7",
      year: 2023,
      source: "ITU Digital Development",
      sourceUrl: "https://www.itu.int/en/ITU-D/Statistics/",
      interpretation:
        "Strong mobile penetration but bandwidth is constrained — design assumes a 4-inch screen and intermittent connectivity.",
    },
  ],
  automationCalibration: {
    "1": 0.9,
    "2": 1.0,
    "3": 0.85,
    "4": 0.75,
    "5": 0.8,
    "6": 1.0,
    "7": 0.75,
    "8": 1.0,
    "9": 1.05,
  },
  trajectoryNote:
    "Wittgenstein Centre projections show Ghana's tertiary attainment rising through 2035, but the bulk of new entrants will still come through TVET and informal apprenticeship. The fastest-growing demand sits in repair-and-maintenance services, agro-processing micro-enterprise, and last-mile digital intermediation — exactly where Amara's existing skills are durable.",
  opportunityTypes: [
    { key: "self_employment", label: "Micro-enterprise", description: "Repair shop, salon, food vending" },
    { key: "training", label: "Apprenticeship / TVET", description: "COTVET-recognised programmes" },
    { key: "gig", label: "Platform / gig", description: "Bolt, Yango, freelance" },
    { key: "formal_employment", label: "Formal job", description: "SME, NGO or corporate" },
  ],
  // Closest West-African accent in YarnGPT for a Ghanaian listener.
  voice: "Chinenye",
  i18n: {
    heroGreeting: "Akwaaba!",
    yourSkills: "Your Skills, Mapped",
    tellUs: "Tell us about yourself",
    education: "Highest education",
    languages: "Languages you speak",
    informalExperience: "What work or skills have you built outside school?",
    informalHelp: "Repair work, trading, self-taught coding, helping family business, YouTube learning — all of it counts.",
    competencies: "What can you actually do? (be specific)",
    competenciesHelp: "Concrete tasks: 'replace a phone screen', 'manage stall takings', 'set up Facebook page for a shop'.",
    analyze: "Map my skills",
    tryPersona: "Try as Amara",
    yourProfile: "Your portable skills profile",
    riskLens: "AI readiness & displacement risk",
    durableSkills: "Skills that stay durable",
    adjacentSkills: "Adjacent resilient skills to learn",
    signalsTitle: "Real labor-market signals — Ghana",
    trajectory: "2025–2035 outlook",
  },
};

export default config;
