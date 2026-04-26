import type { CountryConfig } from "./types";

const config: CountryConfig = {
  code: "in",
  country: "India",
  flag: "🇮🇳",
  contextLabel: "Rural Agricultural Economy",
  languageCode: "hi",
  languageName: "हिन्दी (Hindi)",
  localGreeting: "नमस्ते! स्वागत है।",
  persona: {
    name: "Priya",
    age: 21,
    location: "Bareilly district, Uttar Pradesh",
    education: "Class 12 (Higher Secondary)",
    languages: "Hindi, Awadhi, basic English",
    informalExperience:
      "Helps run the family's 2-acre wheat and dairy plot. Operates a small tailoring side-business stitching blouses and school uniforms. Learned simple smartphone shopkeeping for the local kirana from a Digital Sakhi training.",
    competencies:
      "Operate sewing machine, basic pattern-cutting, take garment measurements, manage UPI payments, milk-yield record-keeping, train two female cousins.",
  },
  educationLevels: [
    { label: "कोई औपचारिक शिक्षा नहीं / No formal education", iscedLevel: 0 },
    { label: "प्राथमिक / Primary (Class 1–5)", iscedLevel: 1 },
    { label: "उच्च प्राथमिक / Upper Primary (Class 6–8)", iscedLevel: 2 },
    { label: "माध्यमिक / Class 10 (SSC)", iscedLevel: 3 },
    { label: "उच्चतर माध्यमिक / Class 12 (HSC)", iscedLevel: 3 },
    { label: "आईटीआई / डिप्लोमा / ITI / Diploma", iscedLevel: 5 },
    { label: "स्नातक / Bachelor's", iscedLevel: 6 },
  ],
  laborSignals: [
    {
      labelKey: "Informal employment (% non-agric employment)",
      value: "88.4%",
      year: 2022,
      source: "ILOSTAT — Informal employment by sex",
      sourceUrl: "https://ilostat.ilo.org/topics/informality/",
      interpretation:
        "Even outside farming, almost 9 in 10 workers are in informal arrangements — invisible to most labour-market platforms.",
    },
    {
      labelKey: "Youth NEET rate (15–24)",
      value: "23.5%",
      year: 2023,
      source: "World Bank WDI — SL.UEM.NEET.ZS",
      sourceUrl: "https://data.worldbank.org/indicator/SL.UEM.NEET.ZS",
      interpretation:
        "Nearly 1 in 4 young Indians is not in employment, education or training — concentrated among rural women.",
    },
    {
      labelKey: "Employment in agriculture (% of total)",
      value: "44.3%",
      year: 2023,
      source: "World Bank WDI — modeled ILO estimate",
      sourceUrl: "https://data.worldbank.org/indicator/SL.AGR.EMPL.ZS",
      interpretation:
        "Agriculture still anchors 4 in 10 jobs. Skills mapping that ignores farm-adjacent competencies misses most rural youth.",
    },
    {
      labelKey: "Mobile broadband subscriptions (per 100)",
      value: "85.6",
      year: 2023,
      source: "ITU Digital Development",
      sourceUrl: "https://www.itu.int/en/ITU-D/Statistics/",
      interpretation:
        "High mobile penetration but device-sharing is the norm in rural households — design must work on entry-level Android.",
    },
  ],
  automationCalibration: {
    "1": 0.9,
    "2": 1.0,
    "3": 0.9,
    "4": 0.8,
    "5": 0.85,
    "6": 0.8, // smallholder agriculture: lower than US calibration — mechanisation slow
    "7": 0.85,
    "8": 1.0,
    "9": 1.0,
  },
  trajectoryNote:
    "Wittgenstein Centre projections show India's working-age population peaking around 2045 with rapidly rising secondary completion. By 2035, demand for agro-processing, allied health, garment-cluster supervisors and last-mile fintech operators is projected to grow faster than the rate of mechanisation in smallholder agriculture — Priya's stitched-skill profile is well-positioned if she adds digital quality-control and basic credit literacy.",
  opportunityTypes: [
    { key: "self_employment", label: "Micro-enterprise / SHG", description: "Self-help group, tailoring unit, dairy" },
    { key: "training", label: "Skill India / ITI", description: "PMKVY, ITI, RPL certification" },
    { key: "gig", label: "Platform / gig", description: "Urban Company, Meesho reseller" },
    { key: "formal_employment", label: "Formal job", description: "Factory, NGO, government scheme" },
  ],
  // YarnGPT is Nigerian-tuned; "Adam" is its clearest neutral-English voice
  // for non-Nigerian listeners until a regional TTS is added for India.
  voice: "Adam",
  i18n: {
    heroGreeting: "नमस्ते!",
    yourSkills: "आपके कौशल, मानचित्रित / Your Skills, Mapped",
    tellUs: "अपने बारे में बताएं / Tell us about yourself",
    education: "उच्चतम शिक्षा / Highest education",
    languages: "आप कौन सी भाषाएँ बोलते हैं / Languages you speak",
    informalExperience: "स्कूल के बाहर आपने कौन से कौशल बनाए हैं? / What skills have you built outside school?",
    informalHelp: "खेती, सिलाई, दुकान, स्व-शिक्षित कौशल — सब कुछ मायने रखता है / Farming, stitching, shopkeeping, self-taught skills — all of it counts.",
    competencies: "आप वास्तव में क्या कर सकते हैं? / What can you actually do? (be specific)",
    competenciesHelp: "ठोस कार्य लिखें: 'सिलाई मशीन चलाना', 'UPI से भुगतान लेना', 'दूध का रिकॉर्ड रखना'.",
    analyze: "मेरे कौशल मानचित्रित करें / Map my skills",
    tryPersona: "Priya के रूप में आज़माएँ / Try as Priya",
    yourProfile: "आपकी पोर्टेबल कौशल प्रोफ़ाइल / Your portable skills profile",
    riskLens: "AI तत्परता और विस्थापन जोखिम / AI readiness & displacement risk",
    durableSkills: "टिकाऊ कौशल / Skills that stay durable",
    adjacentSkills: "सीखने के लिए लचीले कौशल / Adjacent resilient skills to learn",
    signalsTitle: "वास्तविक श्रम बाज़ार संकेत — भारत / Real labor-market signals — India",
    trajectory: "2025–2035 दृष्टिकोण / 2025–2035 outlook",
  },
};

export default config;
