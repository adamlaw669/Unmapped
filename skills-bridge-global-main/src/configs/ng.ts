import type { CountryConfig } from "./types";

const config: CountryConfig = {
  code: "ng",
  country: "Nigeria",
  flag: "🇳🇬",
  contextLabel: "Urban Informal Economy",
  languageCode: "en",
  languageName: "English (Nigerian)",
  localGreeting: "Sannu! Welcome.",
  persona: {
    name: "Chinedu",
    age: 24,
    location: "Aba, Abia State",
    education: "Senior Secondary Certificate (SSCE)",
    languages: "Igbo, English, Pidgin",
    informalExperience:
      "Running a phone repair stall in the market for 4 years. Self-taught HTML and basic Python from YouTube on a shared family laptop. Helps neighbours with WhatsApp Business setup.",
    competencies:
      "Soldering and component replacement, basic web pages, customer haggling, bookkeeping in a notebook, training two younger apprentices.",
  },
  educationLevels: [
    { label: "No formal education", iscedLevel: 0 },
    { label: "Primary school", iscedLevel: 1 },
    { label: "Junior Secondary School (JSS)", iscedLevel: 2 },
    { label: "Senior Secondary Certificate (SSCE / WAEC)", iscedLevel: 3 },
    { label: "OND / NCE", iscedLevel: 5 },
    { label: "HND / Bachelor's", iscedLevel: 6 },
    { label: "Postgraduate", iscedLevel: 7 },
  ],
  laborSignals: [
    {
      labelKey: "Informal employment (% non-agric employment)",
      value: "92.6%",
      year: 2023,
      source: "ILOSTAT — Informal employment by sex",
      sourceUrl: "https://ilostat.ilo.org/topics/informality/",
      interpretation:
        "More than 9 in 10 non-agricultural jobs are informal. Most labour-market signals never reach the formal record.",
    },
    {
      labelKey: "Youth NEET rate (15–24)",
      value: "21.0%",
      year: 2023,
      source: "World Bank WDI — SL.UEM.NEET.ZS",
      sourceUrl: "https://data.worldbank.org/indicator/SL.UEM.NEET.ZS",
      interpretation:
        "1 in 5 young Nigerians is not in employment, education or training — the population UNMAPPED is built for.",
    },
    {
      labelKey: "Wage & salaried workers (% of employment)",
      value: "16.9%",
      year: 2023,
      source: "World Bank WDI — modeled ILO estimate",
      sourceUrl: "https://data.worldbank.org/indicator/SL.EMP.WORK.ZS",
      interpretation:
        "Most workers are self-employed or contributing family workers, not wage earners. Job-matching infrastructure built around payroll misses the majority.",
    },
    {
      labelKey: "Mobile broadband subscriptions (per 100)",
      value: "44.5",
      year: 2023,
      source: "ITU Digital Development",
      sourceUrl: "https://www.itu.int/en/ITU-D/Statistics/",
      interpretation:
        "Half the population has mobile internet — design must assume shared devices and intermittent bandwidth.",
    },
  ],
  // Urban informal context: routine clerical risk slightly lower (less digitised),
  // craft + services risk lower (physical presence, last-mile contact),
  // elementary occupations risk higher (price competition + platform displacement).
  automationCalibration: {
    "1": 0.9,
    "2": 1.0,
    "3": 0.85,
    "4": 0.7,
    "5": 0.8,
    "6": 1.0,
    "7": 0.75,
    "8": 1.0,
    "9": 1.1,
  },
  trajectoryNote:
    "By 2035, Wittgenstein Centre projections show Nigeria's working-age population gaining ~25 million people while secondary completion rises only modestly. Demand for hands-on technical trades, micro-entrepreneurship and digital intermediation services is projected to outpace formal payroll growth — durable skills sit in customer trust, repair craft, and bridging others to digital tools.",
  opportunityTypes: [
    { key: "self_employment", label: "Micro-enterprise", description: "Market stall, repair shop, services" },
    { key: "gig", label: "Platform / gig", description: "Bolt, Glovo, freelance" },
    { key: "training", label: "Apprenticeship / TVET", description: "Industrial Training Fund, NDE skills" },
    { key: "formal_employment", label: "Formal job", description: "SME or corporate role" },
  ],
  // Yoruba name, warm Nigerian voice — fits the home-market default.
  voice: "Idera",
  i18n: {
    heroGreeting: "Sannu!",
    yourSkills: "Your Skills, Mapped",
    tellUs: "Tell us about yourself",
    education: "Highest education",
    languages: "Languages you speak",
    informalExperience: "What work or skills have you built outside school?",
    informalHelp: "Repair work, market trading, self-taught skills, helping family business, online learning — all of it counts.",
    competencies: "What can you actually do? (be specific)",
    competenciesHelp: "List concrete tasks: 'replace phone screens', 'use WhatsApp Business', 'manage stall money'.",
    analyze: "Map my skills",
    tryPersona: "Try as Chinedu",
    yourProfile: "Your portable skills profile",
    riskLens: "AI readiness & displacement risk",
    durableSkills: "Skills that stay durable",
    adjacentSkills: "Adjacent resilient skills to learn",
    signalsTitle: "Real labor-market signals — Nigeria",
    trajectory: "2025–2035 outlook",
  },
};

export default config;
