import Link from "next/link";
import nigeriaConfigRaw from "../../configs/nigeria.json";
import indiaConfigRaw from "../../configs/india.json";
import automationDataRaw from "../../data/automation.json";

export default function InfrastructurePage() {
  const nigeriaConfig = nigeriaConfigRaw as Record<string, unknown>;
  const indiaConfig = indiaConfigRaw as Record<string, unknown>;
  const automationData = automationDataRaw as Record<string, unknown>;

  const configurableFields = [
    { key: "education_levels", description: "Education taxonomy — maps local credentials to ISCED levels" },
    { key: "automation_calibration", description: "LMIC calibration factor applied to Frey-Osborne US baseline scores" },
    { key: "labor_signals", description: "Real econometric signals sourced from ILO ILOSTAT / World Bank WDI" },
    { key: "wittgenstein_projection", description: "2025–2035 education projections from the Wittgenstein Centre" },
    { key: "opportunity_types", description: "Opportunity categories relevant to this labor market context" },
    { key: "top_growth_sectors", description: "Sector-level growth signals with real sources" },
    { key: "language_hint", description: "UI language preference for this context" },
    { key: "calibration_note", description: "Human-readable explanation of the LMIC calibration rationale" },
  ];

  const systemPromptTemplate = `You are an expert LMIC skills infrastructure analyst for the World Bank UNMAPPED project.

Your task: analyze a young person's informal background and map it to a portable, human-readable skills profile grounded in ISCO-08 principles.

Output ONLY valid JSON with exactly this structure:
{
  "isco_major_group_code": string,
  "isco_major_group_name": string,
  "profile_title": string,
  "skill_level": string,
  "skill_level_description": string,
  "transferable_skills": string[],
  "demonstrated_competencies": string[],
  "closest_occupation_match": string,
  "explanation": string,
  "durable_skills": string[],
  "adjacent_opportunities": string[],
  "honest_note": string
}

Country context (loaded from config): {config.name} — {config.context}
Calibration factor: {config.automation_calibration}x vs US baseline`;

  const stackLayers = [
    {
      layer: "01 · Input Layer",
      description: "Youth or navigator fills informal background — education, experience, self-taught skills. No credentials required.",
      tech: "Next.js form · mobile-friendly · low-bandwidth",
      configurable: "Education taxonomy loaded from country config JSON",
    },
    {
      layer: "02 · Skills Mapping Agent",
      description: "Claude (claude-sonnet-4-6) maps free-text input to ISCO-08 profile. Prompt is templated — not hardcoded to any country.",
      tech: "Anthropic SDK · structured JSON output · system prompt template",
      configurable: "Country context injected at runtime from config",
    },
    {
      layer: "03 · Automation Risk Engine",
      description: "Profile matched to Frey-Osborne occupation dataset. LMIC calibration factor applied from country config.",
      tech: "Local JSON dataset · keyword matching · calibrated probability",
      configurable: "automation_calibration factor per country config",
    },
    {
      layer: "04 · Labor Market Signals",
      description: "Real econometric signals from ILO ILOSTAT, World Bank WDI, ITU — loaded from country config, not hardcoded in app logic.",
      tech: "JSON config · sourced from ILO, WDI, Wittgenstein Centre",
      configurable: "All signals, sources, and notes in labor_signals array",
    },
    {
      layer: "05 · Output Layer",
      description: "Human-readable portable profile. Amara can understand and own it. Honest about limits.",
      tech: "React · Tailwind CSS · structured display",
      configurable: "language_hint controls UI language; all text sourced from profile JSON",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-3 hover:opacity-80">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <span className="text-white text-sm font-bold">U</span>
              </div>
              <span className="font-semibold text-slate-900 text-sm">UNMAPPED</span>
            </Link>
            <span className="text-slate-300">·</span>
            <span className="text-slate-600 text-sm font-medium">Infrastructure View</span>
          </div>
          <Link href="/" className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">
            ← Back to Demo
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* Title */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Infrastructure Layer</h1>
          <p className="text-slate-600 max-w-3xl">
            UNMAPPED is designed as a configurable infrastructure layer — not a hardcoded app. Any government, NGO, or training provider can add a new country context by creating one JSON config file. No code changes required.
          </p>
        </div>

        {/* Configurable Parameters */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-1">What is Configurable</h2>
          <p className="text-sm text-slate-500 mb-4">
            These parameters are inputs to the system — changing them changes behavior without touching application code.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {configurableFields.map((f) => (
              <div key={f.key} className="flex gap-3 bg-slate-50 rounded-lg p-3">
                <code className="text-xs font-mono text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded h-fit whitespace-nowrap">
                  {f.key}
                </code>
                <p className="text-xs text-slate-600 leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Stack Diagram */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">System Architecture</h2>
          <div className="space-y-3">
            {stackLayers.map((l) => (
              <div key={l.layer} className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-slate-50 rounded-lg border border-slate-100">
                <div>
                  <p className="text-xs font-mono text-indigo-600 font-medium">{l.layer}</p>
                  <p className="text-sm font-medium text-slate-800 mt-0.5">{l.description}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Tech</p>
                  <p className="text-xs text-slate-600">{l.tech}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Configurable via</p>
                  <p className="text-xs text-emerald-700 font-medium">{l.configurable}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Skills Mapping Prompt */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-1">Skills Mapping Agent Prompt</h2>
          <p className="text-sm text-slate-500 mb-4">
            The system prompt template used by Claude. Country context is injected at runtime — not hardcoded.
          </p>
          <pre className="bg-slate-900 text-slate-100 rounded-lg p-4 text-xs font-mono overflow-x-auto whitespace-pre-wrap leading-relaxed">
            {systemPromptTemplate}
          </pre>
        </div>

        {/* Side-by-side Country Configs */}
        <div>
          <h2 className="text-lg font-semibold text-slate-900 mb-1">Country Configuration Files</h2>
          <p className="text-sm text-slate-500 mb-4">
            Adding a new country means adding one JSON file to <code className="text-indigo-600 font-mono text-xs bg-indigo-50 px-1 py-0.5 rounded">configs/</code>. The application reads it automatically. Key differences are highlighted below.
          </p>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {[
              { label: "🇳🇬 nigeria.json", data: nigeriaConfig, highlight: "automation_calibration: 1.15" },
              { label: "🇮🇳 india.json", data: indiaConfig, highlight: "automation_calibration: 1.25" },
            ].map(({ label, data, highlight }) => (
              <div key={label} className="bg-slate-900 rounded-xl overflow-hidden">
                <div className="flex items-center justify-between px-4 py-2 bg-slate-800">
                  <span className="text-slate-300 text-sm font-mono">{label}</span>
                  <span className="text-emerald-400 text-xs font-mono">{highlight}</span>
                </div>
                <pre className="text-slate-200 text-xs font-mono p-4 overflow-x-auto overflow-y-auto max-h-96 leading-relaxed">
                  {JSON.stringify(data, null, 2)}
                </pre>
              </div>
            ))}
          </div>
        </div>

        {/* Automation Data */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-1">Automation Dataset</h2>
          <p className="text-sm text-slate-500 mb-4">
            Frey &amp; Osborne (2013) automation probabilities, curated for LMIC-relevant occupations. The app keyword-matches the AI-generated occupation label to this dataset, then applies the country calibration factor.
          </p>
          <div className="bg-slate-900 rounded-xl overflow-hidden">
            <div className="px-4 py-2 bg-slate-800">
              <span className="text-slate-300 text-sm font-mono">data/automation.json</span>
            </div>
            <pre className="text-slate-200 text-xs font-mono p-4 overflow-x-auto overflow-y-auto max-h-80 leading-relaxed">
              {JSON.stringify(automationData, null, 2)}
            </pre>
          </div>
        </div>

        {/* How to add a new country */}
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-emerald-900 mb-2">How to Add a New Country Context</h2>
          <ol className="space-y-2 text-sm text-emerald-800">
            <li className="flex gap-3">
              <span className="font-bold shrink-0">1.</span>
              <span>Create <code className="font-mono bg-emerald-100 px-1 rounded">configs/ghana.json</code> (or any country ID) following the schema above.</span>
            </li>
            <li className="flex gap-3">
              <span className="font-bold shrink-0">2.</span>
              <span>Populate <code className="font-mono bg-emerald-100 px-1 rounded">labor_signals</code> with real ILO/World Bank data for that country.</span>
            </li>
            <li className="flex gap-3">
              <span className="font-bold shrink-0">3.</span>
              <span>Set <code className="font-mono bg-emerald-100 px-1 rounded">automation_calibration</code> based on the country&apos;s infrastructure context (1.0 = US baseline; LMIC typically 1.10–1.30).</span>
            </li>
            <li className="flex gap-3">
              <span className="font-bold shrink-0">4.</span>
              <span>Add the country to the COUNTRIES array in <code className="font-mono bg-emerald-100 px-1 rounded">app/page.tsx</code> toggle. The rest of the system reads the config automatically.</span>
            </li>
            <li className="flex gap-3">
              <span className="font-bold shrink-0">5.</span>
              <span>No code changes to the AI mapping logic, risk engine, or output layer required.</span>
            </li>
          </ol>
        </div>

        {/* Honest Limits */}
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-amber-900 mb-2">Honest Limits</h2>
          <ul className="space-y-2 text-sm text-amber-800">
            <li className="flex gap-2"><span>·</span><span>Frey-Osborne scores are US-centric and from 2013. Our LMIC calibration is a directional adjustment, not a precise measurement — real LMIC automation studies are scarce.</span></li>
            <li className="flex gap-2"><span>·</span><span>The skills mapping is as good as what the user describes. Short or vague inputs produce generic profiles. Better UX and navigator-assisted input would improve this.</span></li>
            <li className="flex gap-2"><span>·</span><span>Labor signals are sourced from real datasets but are hardcoded snapshots — a production version would pull live from ILOSTAT and World Bank APIs.</span></li>
            <li className="flex gap-2"><span>·</span><span>ISCO-08 matching is approximate for informal occupations that don&apos;t map cleanly to formal classifications — a known gap in skills taxonomy literature.</span></li>
            <li className="flex gap-2"><span>·</span><span>This is a functional POC. A production system would need navigator-assisted onboarding, persistent profiles, and API integrations with training provider databases.</span></li>
          </ul>
        </div>
      </main>

      <footer className="mt-8 border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 py-6 flex items-center justify-between text-xs text-slate-400">
          <span>UNMAPPED Skills Bridge · World Bank × Hack-Nation Challenge 05</span>
          <Link href="/" className="text-indigo-500 hover:text-indigo-600 font-medium">← Back to Demo</Link>
        </div>
      </footer>
    </div>
  );
}
