"use client";

import { useState } from "react";
import Link from "next/link";
import { AnalyzeResponse, CountryConfig } from "@/lib/types";

const COUNTRIES = [
  { id: "nigeria", name: "Nigeria", flag: "🇳🇬", context: "Urban Informal Economy" },
  { id: "india", name: "India", flag: "🇮🇳", context: "Rural Agricultural Economy" },
];

const AMARA_EXAMPLES: Record<string, { education: string; languages: string; experience: string; skills: string }> = {
  nigeria: {
    education: "Senior Secondary School (SSS3 / WAEC/NECO)",
    languages: "English, Yoruba, Igbo",
    experience:
      "5 years running a phone repair shop in Lagos. Fix smartphones, tablets, and laptops — screen replacements, motherboard-level diagnosis, software flashing. Order parts from Alaba market. Manage 3 part-time workers. Keep handwritten accounts. Handle customer disputes.",
    skills:
      "Taught myself basic HTML and CSS from YouTube videos. Use WhatsApp Business for customer orders. Can diagnose most Android faults by symptom pattern. Self-studying Python basics on my phone.",
  },
  india: {
    education: "Higher Secondary (Class 11–12 / Intermediate)",
    languages: "Hindi, Bhojpuri, basic English",
    experience:
      "3 years doing mobile phone repair from home in Patna district. Fix screens, charging ports, software issues. Also help with seasonal harvesting and operate a small vegetable cart with my family. Have used WhatsApp to take repair bookings and negotiate with suppliers.",
    skills:
      "Watched YouTube repair tutorials in Hindi. Learnt basic accounting to track repair costs. Can identify parts from exploded diagrams. Working through a free Coursera course on digital marketing on my phone.",
  },
};

function RiskBar({ percent, color }: { percent: number; color: string }) {
  const colorMap: Record<string, string> = {
    green: "bg-emerald-500",
    amber: "bg-amber-400",
    orange: "bg-orange-500",
    red: "bg-red-500",
  };
  const textMap: Record<string, string> = {
    green: "text-emerald-700",
    amber: "text-amber-700",
    orange: "text-orange-700",
    red: "text-red-700",
  };
  const bgMap: Record<string, string> = {
    green: "bg-emerald-50 border-emerald-200",
    amber: "bg-amber-50 border-amber-200",
    orange: "bg-orange-50 border-orange-200",
    red: "bg-red-50 border-red-200",
  };
  return (
    <div className={`rounded-lg border p-4 ${bgMap[color] ?? "bg-slate-50 border-slate-200"}`}>
      <div className="flex items-center justify-between mb-2">
        <span className={`text-3xl font-bold ${textMap[color] ?? "text-slate-700"}`}>{percent}%</span>
        <span className={`text-sm font-medium px-2 py-0.5 rounded-full ${bgMap[color]} ${textMap[color]}`}>
          automation risk
        </span>
      </div>
      <div className="w-full bg-white rounded-full h-3 border border-slate-200">
        <div
          className={`h-3 rounded-full transition-all duration-700 ${colorMap[color] ?? "bg-slate-400"}`}
          style={{ width: `${Math.min(percent, 100)}%` }}
        />
      </div>
      <p className="text-xs text-slate-500 mt-1">LMIC-calibrated · Frey &amp; Osborne (2013) baseline</p>
    </div>
  );
}

function Chip({ text, variant = "default" }: { text: string; variant?: "green" | "blue" | "slate" | "default" }) {
  const styles = {
    green: "bg-emerald-100 text-emerald-800 border-emerald-200",
    blue: "bg-blue-100 text-blue-800 border-blue-200",
    slate: "bg-slate-100 text-slate-700 border-slate-200",
    default: "bg-indigo-100 text-indigo-800 border-indigo-200",
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${styles[variant]}`}>
      {text}
    </span>
  );
}

function SignalCard({ label, value, source, note }: { label: string; value: string; source: string; note: string }) {
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-4">
      <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">{label}</p>
      <p className="text-2xl font-bold text-slate-900">{value}</p>
      <p className="text-xs text-slate-400 mt-0.5">{source}</p>
      <p className="text-xs text-slate-600 mt-2 leading-relaxed">{note}</p>
    </div>
  );
}

export default function Home() {
  const [country, setCountry] = useState("nigeria");
  const [education, setEducation] = useState("");
  const [languages, setLanguages] = useState("");
  const [experience, setExperience] = useState("");
  const [skills, setSkills] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalyzeResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selectedCountry = COUNTRIES.find((c) => c.id === country)!;

  function loadExample() {
    const ex = AMARA_EXAMPLES[country];
    setEducation(ex.education);
    setLanguages(ex.languages);
    setExperience(ex.experience);
    setSkills(ex.skills);
    setResult(null);
    setError(null);
  }

  function switchCountry(newCountry: string) {
    setCountry(newCountry);
    setResult(null);
    setError(null);
    setEducation("");
    setLanguages("");
    setExperience("");
    setSkills("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ education, languages, experience, skills, country }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Analysis failed");
      setResult(data);
      setTimeout(() => {
        document.getElementById("results-section")?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const config: CountryConfig | null = result?.config ?? null;
  const profile = result?.profile ?? null;
  const risk = result?.risk ?? null;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm font-bold">U</span>
            </div>
            <div>
              <span className="font-semibold text-slate-900 text-sm">UNMAPPED</span>
              <span className="hidden sm:inline text-slate-400 text-sm"> · Skills Bridge</span>
            </div>
          </div>

          {/* Country Toggle */}
          <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
            {COUNTRIES.map((c) => (
              <button
                key={c.id}
                onClick={() => switchCountry(c.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                  country === c.id
                    ? "bg-white shadow-sm text-slate-900"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                <span>{c.flag}</span>
                <span className="hidden sm:inline">{c.name}</span>
                <span className="sm:hidden">{c.name.slice(0, 3)}</span>
              </button>
            ))}
          </div>

          <Link
            href="/infrastructure"
            className="text-xs text-indigo-600 hover:text-indigo-700 font-medium hidden sm:block"
          >
            Infrastructure View →
          </Link>
        </div>

        {/* Context banner */}
        <div className="max-w-5xl mx-auto px-4 pb-2">
          <p className="text-xs text-slate-500">
            Context: <span className="font-medium text-slate-700">{selectedCountry.flag} {selectedCountry.name} — {selectedCountry.context}</span>
            <span className="ml-2 text-slate-400">· Switch country to reconfigure all signals, education taxonomy, and risk calibration</span>
          </p>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Hero */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">
            Skills Bridge
          </h1>
          <p className="text-slate-600 max-w-2xl">
            Map informal experience to a portable skills profile. Get an honest automation risk assessment grounded in real labor market data. Built for youth like Amara — 600M+ unmapped by the formal economy.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left: Input Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-slate-900">Your Background</h2>
                <button
                  onClick={loadExample}
                  className="text-xs text-indigo-600 hover:text-indigo-700 font-medium bg-indigo-50 px-2.5 py-1 rounded-md"
                >
                  Load Amara Example
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Education Level
                  </label>
                  {country === "nigeria" ? (
                    <select
                      value={education}
                      onChange={(e) => setEducation(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                      required
                    >
                      <option value="">Select level…</option>
                      {[
                        "No formal education",
                        "Primary school (JSS1-JSS2 level)",
                        "Junior Secondary School (JSS3 / Basic 9)",
                        "Senior Secondary School (SSS3 / WAEC/NECO)",
                        "Vocational / Technical Certificate (City & Guilds, NABTEB)",
                        "National Diploma (OND)",
                        "Higher National Diploma (HND)",
                        "Bachelor's degree",
                        "Postgraduate (MSc/PhD)",
                      ].map((l) => (
                        <option key={l} value={l}>{l}</option>
                      ))}
                    </select>
                  ) : (
                    <select
                      value={education}
                      onChange={(e) => setEducation(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                      required
                    >
                      <option value="">Select level…</option>
                      {[
                        "No formal education",
                        "Primary (Class 1–5)",
                        "Upper Primary (Class 6–8)",
                        "Secondary (Class 9–10 / Matriculation)",
                        "Higher Secondary (Class 11–12 / Intermediate)",
                        "ITI / Vocational Certificate",
                        "Diploma (Polytechnic / 3-year)",
                        "Bachelor's degree (BA / BSc / BCom)",
                        "Postgraduate (MA / MSc / MTech)",
                      ].map((l) => (
                        <option key={l} value={l}>{l}</option>
                      ))}
                    </select>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Languages Spoken
                  </label>
                  <input
                    type="text"
                    value={languages}
                    onChange={(e) => setLanguages(e.target.value)}
                    placeholder="e.g. English, Yoruba, Hausa"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Work & Life Experience
                    <span className="ml-1 text-slate-400 font-normal text-xs">— be specific, informal counts</span>
                  </label>
                  <textarea
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    rows={5}
                    placeholder="e.g. 3 years fixing phones for neighbours. Ran a small fabric stall at the market. Helped manage accounts for my uncle's shop…"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Skills You Taught Yourself
                  </label>
                  <textarea
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    rows={3}
                    placeholder="e.g. Basic coding from YouTube, WhatsApp Business, Excel, sewing patterns…"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                  />
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-medium rounded-lg px-4 py-2.5 text-sm transition-colors flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Mapping your skills…
                    </>
                  ) : (
                    "Analyze My Skills"
                  )}
                </button>
              </form>
            </div>

            {/* Low-bandwidth note */}
            <p className="mt-3 text-xs text-slate-400 text-center">
              Designed for low-bandwidth · Works on mobile · No account needed
            </p>
          </div>

          {/* Right: Results */}
          <div className="lg:col-span-3 space-y-4" id="results-section">
            {!result && !loading && (
              <div className="bg-white rounded-xl border border-dashed border-slate-300 p-10 flex flex-col items-center justify-center text-center">
                <div className="w-12 h-12 bg-indigo-50 rounded-full flex items-center justify-center mb-3">
                  <svg className="w-6 h-6 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <p className="text-slate-500 text-sm font-medium">Your skills profile will appear here</p>
                <p className="text-slate-400 text-xs mt-1">Fill in your background or load the Amara example →</p>
              </div>
            )}

            {loading && (
              <div className="bg-white rounded-xl border border-slate-200 p-10 flex flex-col items-center justify-center text-center">
                <svg className="animate-spin h-8 w-8 text-indigo-500 mb-3" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                <p className="text-slate-600 text-sm font-medium">Mapping your skills…</p>
                <p className="text-slate-400 text-xs mt-1">Calling skills mapping agent · Matching automation data · Loading local signals</p>
              </div>
            )}

            {result && profile && risk && config && (
              <>
                {/* Profile Card */}
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <div className="bg-indigo-600 px-5 py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-indigo-200 text-xs font-medium uppercase tracking-wide">Portable Skills Profile</span>
                        <h3 className="text-white text-lg font-semibold mt-0.5">{profile.profile_title}</h3>
                      </div>
                      <span className="bg-indigo-500 text-indigo-100 text-xs px-2 py-1 rounded-md font-mono whitespace-nowrap">
                        ISCO-{profile.isco_major_group_code}
                      </span>
                    </div>
                  </div>
                  <div className="p-5 space-y-4">
                    <div className="flex gap-4 text-sm">
                      <div>
                        <p className="text-xs text-slate-500 uppercase tracking-wide font-medium">Classification</p>
                        <p className="text-slate-800 font-medium">{profile.isco_major_group_name}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 uppercase tracking-wide font-medium">Skill Level</p>
                        <p className="text-slate-800 font-medium">{profile.skill_level}</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-slate-700 mb-2">What this means:</p>
                      <p className="text-sm text-slate-600 leading-relaxed bg-slate-50 rounded-lg p-3">
                        {profile.explanation}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-slate-700 mb-2">Transferable Skills</p>
                      <div className="flex flex-wrap gap-1.5">
                        {profile.transferable_skills.map((s) => (
                          <Chip key={s} text={s} variant="default" />
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-slate-700 mb-2">Demonstrated Competencies</p>
                      <div className="flex flex-wrap gap-1.5">
                        {profile.demonstrated_competencies.map((s) => (
                          <Chip key={s} text={s} variant="slate" />
                        ))}
                      </div>
                    </div>

                    <div className="bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
                      <p className="text-xs text-amber-700 font-medium">Honest note</p>
                      <p className="text-xs text-amber-600 mt-0.5">{profile.honest_note}</p>
                    </div>
                  </div>
                </div>

                {/* Risk Assessment */}
                <div className="bg-white rounded-xl border border-slate-200 p-5">
                  <h3 className="font-semibold text-slate-900 mb-1">AI Readiness &amp; Displacement Risk</h3>
                  <p className="text-xs text-slate-500 mb-4">
                    Matched to: <span className="font-medium text-slate-700">{risk.matched_occupation}</span>
                    {" · "}ISCO Group {risk.isco_group} — {risk.isco_label}
                  </p>

                  <RiskBar percent={risk.risk_percent} color={risk.risk_color} />

                  <div className="mt-3 text-xs text-slate-500 bg-slate-50 rounded-lg p-3 leading-relaxed">
                    <span className="font-medium text-slate-600">How this is calculated: </span>
                    {risk.calibration_note}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                    <div>
                      <p className="text-sm font-medium text-slate-700 mb-2">Durable Skills <span className="text-emerald-600">(resistant to automation)</span></p>
                      <div className="flex flex-wrap gap-1.5">
                        {profile.durable_skills.map((s) => (
                          <Chip key={s} text={s} variant="green" />
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-700 mb-2">Adjacent Opportunities <span className="text-blue-600">(resilient next steps)</span></p>
                      <div className="flex flex-wrap gap-1.5">
                        {profile.adjacent_opportunities.map((s) => (
                          <Chip key={s} text={s} variant="blue" />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Wittgenstein Projection */}
                <div className="bg-white rounded-xl border border-slate-200 p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <h3 className="font-semibold text-slate-900">Future Landscape</h3>
                    <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full font-medium">
                      {config.wittgenstein_projection.period}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mb-3">{config.wittgenstein_projection.region} — Wittgenstein Centre projections</p>
                  <ul className="space-y-2">
                    {config.wittgenstein_projection.findings.map((f, i) => (
                      <li key={i} className="flex gap-2 text-sm text-slate-600">
                        <span className="text-purple-400 mt-0.5 shrink-0">→</span>
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="text-xs text-slate-400 mt-3">{config.wittgenstein_projection.source}</p>
                </div>

                {/* Econometric Signals */}
                <div className="bg-white rounded-xl border border-slate-200 p-5">
                  <h3 className="font-semibold text-slate-900 mb-1">Labor Market Context</h3>
                  <p className="text-xs text-slate-500 mb-4">
                    Real signals from {config.name} — {config.context}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {config.labor_signals.slice(0, 4).map((s) => (
                      <SignalCard
                        key={s.id}
                        label={s.label}
                        value={s.value}
                        source={s.source}
                        note={s.note}
                      />
                    ))}
                  </div>
                </div>

                {/* Growth Sectors */}
                <div className="bg-white rounded-xl border border-slate-200 p-5">
                  <h3 className="font-semibold text-slate-900 mb-3">Growing Sectors in {config.name}</h3>
                  <div className="space-y-3">
                    {config.top_growth_sectors.map((s) => (
                      <div key={s.sector} className="flex gap-3">
                        <div className="w-2 h-2 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                        <div>
                          <p className="text-sm font-medium text-slate-800">{s.sector}</p>
                          <p className="text-xs text-slate-500">{s.signal}</p>
                          <p className="text-xs text-slate-400">{s.source}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-slate-200 bg-white">
        <div className="max-w-5xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <div>
            <span className="font-medium text-slate-600">UNMAPPED Skills Bridge</span>
            {" · "}World Bank × Hack-Nation Challenge 05
            {" · "}Module 1 + Module 2
          </div>
          <div className="flex items-center gap-4">
            <span>Frey &amp; Osborne (2013) · ILO ILOSTAT · World Bank WDI · Wittgenstein Centre</span>
            <Link href="/infrastructure" className="text-indigo-500 hover:text-indigo-600 font-medium">
              Infrastructure View
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
