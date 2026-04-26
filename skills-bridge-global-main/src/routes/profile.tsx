import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useActiveCountry } from "@/hooks/useCountry";
import { analyzeSkills, type AnalyzeResult } from "@/server/analyze.functions";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Loader2, Sparkles, ShieldAlert, ShieldCheck, ArrowRight } from "lucide-react";
import { SpeakButton } from "@/components/SpeakButton";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Profile · UNMAPPED Skills Bridge" },
      {
        name: "description",
        content:
          "Tell us about your informal skills. UNMAPPED maps them to a portable ISCO-08 profile and an honest AI-readiness assessment.",
      },
      { property: "og:title", content: "Map your skills · UNMAPPED" },
      {
        property: "og:description",
        content:
          "From phone repair and YouTube coding to a portable, explainable skills profile in seconds.",
      },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { code, config } = useActiveCountry();
  const analyze = useServerFn(analyzeSkills);

  const [education, setEducation] = useState("");
  const [languages, setLanguages] = useState("");
  const [informal, setInformal] = useState("");
  const [competencies, setCompetencies] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalyzeResult | null>(null);

  const fillPersona = () => {
    setEducation(config.persona.education);
    setLanguages(config.persona.languages);
    setInformal(config.persona.informalExperience);
    setCompetencies(config.persona.competencies);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    setResult(null);
    try {
      const res = await analyze({
        data: {
          country: code,
          // For custom (user-added) countries, send the full config inline so
          // the server can validate + use it without trusting localStorage.
          ...(config.isCustom ? { customConfig: config } : {}),
          education,
          languages,
          informalExperience: informal,
          competencies,
        },
      });
      setResult(res);
      // Smooth scroll to results after layout
      requestAnimationFrame(() => {
        document
          .getElementById("results")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please retry.");
    } finally {
      setLoading(false);
    }
  };

  const t = (key: string, fallback?: string) => config.i18n[key] ?? fallback ?? key;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-primary">
            {config.flag} {config.country} · {config.contextLabel}
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
            {t("yourSkills", "Your Skills, Mapped")}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            {config.localGreeting}
          </p>
        </div>
        <Button variant="outline" onClick={fillPersona} type="button">
          <Sparkles className="mr-2 h-4 w-4" />
          {t("tryPersona", `Try as ${config.persona.name}`)}
        </Button>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        {/* Form */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold">{t("tellUs", "Tell us about yourself")}</h2>
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
            <SpeakButton
              text={t("tellUs", "Tell us about yourself")}
              ariaLabel="Listen to the whole prompt"
            />
            Tap the speaker on any prompt to hear it read aloud (YarnGPT, Nigerian voices).
          </p>
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <div className="flex items-center gap-1.5">
                <Label htmlFor="education">{t("education", "Highest education")}</Label>
                <SpeakButton text={t("education", "Highest education")} />
              </div>
              <Select value={education} onValueChange={setEducation}>
                <SelectTrigger id="education" className="mt-1.5">
                  <SelectValue placeholder="Select your highest level" />
                </SelectTrigger>
                <SelectContent>
                  {config.educationLevels.map((lvl) => (
                    <SelectItem key={lvl.label} value={lvl.label}>
                      {lvl.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <Label htmlFor="languages">{t("languages", "Languages you speak")}</Label>
                <SpeakButton text={t("languages", "Languages you speak")} />
              </div>
              <Input
                id="languages"
                value={languages}
                onChange={(e) => setLanguages(e.target.value)}
                placeholder="e.g. Twi, English, Pidgin"
                className="mt-1.5"
                maxLength={200}
              />
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <Label htmlFor="informal">
                  {t("informalExperience", "What work or skills have you built outside school?")}
                </Label>
                <SpeakButton
                  text={t("informalExperience", "What work or skills have you built outside school?")}
                />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {t("informalHelp", "All of it counts.")}
              </p>
              <Textarea
                id="informal"
                value={informal}
                onChange={(e) => setInformal(e.target.value)}
                placeholder="e.g. I have been running a phone repair stall for 4 years..."
                className="mt-1.5 min-h-[110px]"
                maxLength={2000}
              />
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <Label htmlFor="competencies">
                  {t("competencies", "What can you actually do? (be specific)")}
                </Label>
                <SpeakButton
                  text={t("competencies", "What can you actually do? Be specific.")}
                />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {t("competenciesHelp", "Concrete tasks.")}
              </p>
              <Textarea
                id="competencies"
                value={competencies}
                onChange={(e) => setCompetencies(e.target.value)}
                placeholder="e.g. Replace phone screens, manage WhatsApp Business, keep stall takings..."
                className="mt-1.5 min-h-[100px]"
                maxLength={2000}
              />
            </div>

            {error && (
              <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={loading || !education || !informal || !competencies}
              className="w-full"
              size="lg"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Mapping your profile…
                </>
              ) : (
                <>
                  {t("analyze", "Map my skills")}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>
        </Card>

        {/* Results column */}
        <div id="results" className="space-y-6">
          {!result && !loading && <ResultsPlaceholder country={config.country} />}
          {loading && <LoadingState />}
          {result && <ResultsView result={result} country={config.country} />}
        </div>
      </div>

      {/* Econometric signals */}
      <SignalsStrip />
      <div className="mt-10 text-center">
        <Link
          to="/policymaker"
          search={(prev: Record<string, unknown>) => ({ ...prev, country: code })}
          className="inline-flex items-center text-sm font-medium text-primary hover:underline"
        >
          See the policymaker view → aggregate signals for {config.country}
        </Link>
      </div>
    </div>
  );
}

function ResultsPlaceholder({ country }: { country: string }) {
  return (
    <Card className="flex h-full min-h-[280px] flex-col items-center justify-center border-dashed bg-muted/20 p-8 text-center">
      <Sparkles className="h-8 w-8 text-muted-foreground" />
      <p className="mt-3 text-sm font-medium">Your portable profile will appear here.</p>
      <p className="mt-1 max-w-md text-xs text-muted-foreground">
        Fill in the form (or click "Try as ..." to load a {country} persona). We'll map
        your skills to ISCO-08 and run an honest AI-readiness assessment.
      </p>
    </Card>
  );
}

function LoadingState() {
  return (
    <Card className="p-6">
      <div className="flex items-center gap-3">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        <p className="text-sm font-medium">Analysing…</p>
      </div>
      <ul className="mt-4 space-y-2 text-xs text-muted-foreground">
        <li>· Mapping your background to ISCO-08 major groups</li>
        <li>· Matching against Frey-Osborne automation probabilities</li>
        <li>· Applying country calibration for informal-economy task mix</li>
        <li>· Drafting durable + adjacent skill recommendations</li>
      </ul>
    </Card>
  );
}

function ResultsView({ result, country }: { result: AnalyzeResult; country: string }) {
  const riskPct = Math.round(result.risk.calibratedProbability * 100);
  const rawPct = Math.round(result.risk.rawProbability * 100);
  const riskTone =
    riskPct >= 70 ? "high" : riskPct >= 40 ? "medium" : "low";
  const RiskIcon = riskTone === "low" ? ShieldCheck : ShieldAlert;

  return (
    <>
      {/* Profile card */}
      <Card className="p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">
              Your portable profile
            </p>
            <h3 className="mt-1.5 text-xl font-semibold leading-tight">
              {result.profile.profileTitle}
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              ISCO-08 Major Group {result.profile.iscoMajorGroup} —{" "}
              {result.profile.iscoMajorGroupTitle} · Skill level {result.profile.iscoSkillLevel}
            </p>
          </div>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-foreground">
          {result.profile.explanation}
        </p>

        <div className="mt-5">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Transferable skills
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {result.profile.transferableSkills.map((s) => (
              <Badge key={s} variant="secondary" className="font-normal">
                {s}
              </Badge>
            ))}
          </div>
        </div>

        <div className="mt-5">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Occupations this maps to
          </p>
          <ul className="mt-2 list-inside list-disc text-sm text-foreground">
            {result.profile.suggestedOccupationExamples.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
        </div>
      </Card>

      {/* Risk lens */}
      <Card className="p-6">
        <div className="flex items-center gap-2">
          <RiskIcon
            className={
              riskTone === "low"
                ? "h-5 w-5 text-emerald-600"
                : riskTone === "medium"
                  ? "h-5 w-5 text-amber-600"
                  : "h-5 w-5 text-destructive"
            }
          />
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">
            AI readiness & displacement risk · {country}
          </p>
        </div>
        <div className="mt-3 flex items-baseline gap-3">
          <span className="text-4xl font-bold tracking-tight">{riskPct}%</span>
          <span className="text-sm text-muted-foreground">
            calibrated displacement probability
          </span>
        </div>
        <Progress value={riskPct} className="mt-3 h-2" />
        <p className="mt-2 text-xs text-muted-foreground">
          Frey-Osborne baseline: {rawPct}% · Country calibration ×
          {result.risk.calibrationFactor.toFixed(2)} for ISCO group {result.profile.iscoMajorGroup}.
          We show both numbers so you can see exactly what we adjusted.
        </p>

        {result.risk.matchedOccupations.length > 0 && (
          <div className="mt-4 rounded-md border border-border bg-muted/20 p-3">
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Matched against Frey-Osborne (2013) · 702 occupations
              </p>
              <span className="text-[10px] uppercase tracking-wide text-muted-foreground">
                strategy: {result.risk.matchStrategy}
              </span>
            </div>
            <ul className="mt-2 space-y-1 text-xs">
              {result.risk.matchedOccupations.map((m) => (
                <li
                  key={m.socCode + m.occupation}
                  className="flex items-baseline justify-between gap-3"
                >
                  <span className="truncate text-foreground">
                    <span className="font-mono text-[10px] text-muted-foreground">
                      [{m.socCode}]
                    </span>{" "}
                    {m.occupation}
                  </span>
                  <span className="shrink-0 font-mono text-muted-foreground">
                    {Math.round(m.probability * 100)}%
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[10px] text-muted-foreground">
              SOC-2010 codes from US BLS, mapped to ISCO-08 via published
              crosswalk. Probabilities are the authors' originals.
            </p>
          </div>
        )}


        <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-foreground">
          {result.risk.riskNarrative}
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Skills that stay durable
            </p>
            <ul className="mt-2 space-y-1.5 text-sm">
              {result.risk.durableSkills.map((s) => (
                <li key={s} className="flex gap-2">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Adjacent resilient skills to learn
            </p>
            <ul className="mt-2 space-y-2 text-sm">
              {result.risk.adjacentResilientSkills.map((s) => (
                <li key={s.skill}>
                  <p className="font-medium">{s.skill}</p>
                  <p className="text-xs text-muted-foreground">{s.reason}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-5 rounded-md border border-border bg-muted/30 p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            2025–2035 outlook · {country}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed">{result.trajectoryNote}</p>
        </div>
      </Card>
    </>
  );
}

function SignalsStrip() {
  const { config } = useActiveCountry();
  return (
    <section className="mt-14">
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="text-lg font-semibold tracking-tight">
          Real labor-market signals · {config.flag} {config.country}
        </h2>
        <p className="text-xs text-muted-foreground">
          Visible, cited, current — not buried in the algorithm.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {config.laborSignals.map((s) => (
          <Card key={s.labelKey} className="p-4">
            <p className="text-xs text-muted-foreground">{s.labelKey}</p>
            <p className="mt-1 text-2xl font-bold tracking-tight">{s.value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{s.interpretation}</p>
            <p className="mt-3 border-t border-border pt-2 text-[10px] uppercase tracking-wide text-muted-foreground">
              {s.source} · {s.year}
            </p>
          </Card>
        ))}
      </div>
    </section>
  );
}
