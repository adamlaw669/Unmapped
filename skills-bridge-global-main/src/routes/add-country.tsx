import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, Download, Sparkles, Trash2, Upload } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { countryConfigSchema } from "@/configs/schema";
import type { CountryConfig } from "@/configs/types";
import {
  upsertCustomCountry,
  removeCustomCountry,
  useCustomCountries,
} from "@/store/customCountries";
import gh from "@/configs/gh";

export const Route = createFileRoute("/add-country")({
  head: () => ({
    meta: [
      { title: "Add a country · UNMAPPED Skills Bridge" },
      {
        name: "description",
        content:
          "Drop in your own country context — labor signals, calibration, language strings — and UNMAPPED localizes immediately. The configuration is the protocol.",
      },
      { property: "og:title", content: "Add a country · UNMAPPED" },
      {
        property: "og:description",
        content:
          "Use the form builder or paste a JSON config. Validated live, persisted on your device.",
      },
    ],
  }),
  component: AddCountryPage,
});

/* ─── Helpers ─────────────────────────────────────────────────────────── */

function emptyConfig(): CountryConfig {
  return {
    code: "",
    country: "",
    flag: "🌍",
    contextLabel: "",
    languageCode: "en",
    languageName: "English",
    localGreeting: "Welcome.",
    persona: {
      name: "",
      age: 22,
      location: "",
      education: "",
      languages: "",
      informalExperience: "",
      competencies: "",
    },
    educationLevels: [
      { label: "No formal education", iscedLevel: 0 },
      { label: "Primary school", iscedLevel: 1 },
      { label: "Secondary school", iscedLevel: 3 },
    ],
    laborSignals: [
      {
        labelKey: "Informal employment (% non-agric employment)",
        value: "",
        year: 2023,
        source: "ILOSTAT",
        sourceUrl: "https://ilostat.ilo.org/topics/informality/",
        interpretation: "",
      },
      {
        labelKey: "Youth NEET rate (15–24)",
        value: "",
        year: 2023,
        source: "World Bank WDI",
        sourceUrl: "https://data.worldbank.org/indicator/SL.UEM.NEET.ZS",
        interpretation: "",
      },
    ],
    automationCalibration: {
      "1": 1.0, "2": 1.0, "3": 1.0, "4": 1.0, "5": 1.0,
      "6": 1.0, "7": 1.0, "8": 1.0, "9": 1.0,
    },
    trajectoryNote:
      "Describe the 2025–2035 outlook for this country: which sectors grow, which contract, where this profile fits.",
    opportunityTypes: [
      { key: "self_employment", label: "Micro-enterprise", description: "Local self-employment" },
      { key: "training", label: "TVET / training", description: "Technical training pathways" },
    ],
    i18n: { ...gh.i18n },
    isCustom: true,
  };
}

function AddCountryPage() {
  const navigate = useNavigate();
  const customs = useCustomCountries();

  const [config, setConfig] = useState<CountryConfig>(emptyConfig);
  const [pasteJson, setPasteJson] = useState("");
  const [pasteError, setPasteError] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState<string | null>(null);

  const validation = useMemo(() => countryConfigSchema.safeParse(config), [config]);
  const errors = validation.success ? [] : validation.error.issues;
  const errorByPath = useMemo(() => {
    const map: Record<string, string> = {};
    for (const e of errors) map[e.path.join(".")] = e.message;
    return map;
  }, [errors]);

  function update<K extends keyof CountryConfig>(key: K, value: CountryConfig[K]) {
    setConfig((c) => ({ ...c, [key]: value }));
  }
  function updatePersona<K extends keyof CountryConfig["persona"]>(
    key: K,
    value: CountryConfig["persona"][K],
  ) {
    setConfig((c) => ({ ...c, persona: { ...c.persona, [key]: value } }));
  }
  function updateSignal(idx: number, patch: Partial<CountryConfig["laborSignals"][number]>) {
    setConfig((c) => {
      const next = [...c.laborSignals];
      next[idx] = { ...next[idx], ...patch };
      return { ...c, laborSignals: next };
    });
  }
  function updateCalibration(group: string, value: number) {
    setConfig((c) => ({
      ...c,
      automationCalibration: { ...c.automationCalibration, [group]: value },
    }));
  }

  function handleSave() {
    if (!validation.success) return;
    upsertCustomCountry(validation.data);
    setSavedToast(`Saved ${validation.data.country}. Switch in the country picker.`);
    setTimeout(() => setSavedToast(null), 4000);
    navigate({
      to: ".",
      search: (prev: Record<string, unknown>) => ({ ...prev, country: validation.data.code }),
    });
  }

  function handlePasteImport() {
    setPasteError(null);
    try {
      const parsed = JSON.parse(pasteJson);
      const result = countryConfigSchema.safeParse(parsed);
      if (!result.success) {
        setPasteError(
          `Validation failed: ${result.error.issues
            .slice(0, 3)
            .map((i) => `${i.path.join(".") || "root"} — ${i.message}`)
            .join("; ")}`,
        );
        return;
      }
      setConfig({ ...result.data, isCustom: true });
      setPasteJson("");
    } catch (e) {
      setPasteError(e instanceof Error ? e.message : "Invalid JSON");
    }
  }

  function handleFileUpload(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      setPasteJson(String(reader.result ?? ""));
    };
    reader.readAsText(file);
  }

  function handleDownload() {
    const blob = new Blob([JSON.stringify(config, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${config.code || "country"}.unmapped.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8">
        <p className="text-xs font-medium uppercase tracking-wide text-primary">
          Bring your own country
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
          Add a country context
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          UNMAPPED is a protocol, not a product. Describe your country once —
          labor signals, education taxonomy, automation calibration, UI strings —
          and the whole tool localizes. Your config lives on this device until
          you download or share it.
        </p>
      </div>

      {savedToast && (
        <div className="mb-6 rounded-md border border-emerald-500/30 bg-emerald-500/5 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-400">
          {savedToast}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Tabs defaultValue="form">
          <TabsList>
            <TabsTrigger value="form">Guided form</TabsTrigger>
            <TabsTrigger value="json">Paste / upload JSON</TabsTrigger>
          </TabsList>

          <TabsContent value="form" className="mt-4 space-y-4">
            <Card className="space-y-4 p-5">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Identity
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Country name" error={errorByPath["country"]}>
                  <Input
                    value={config.country}
                    onChange={(e) => update("country", e.target.value)}
                    placeholder="Kenya"
                    maxLength={80}
                  />
                </Field>
                <Field label="Short code (lowercase)" error={errorByPath["code"]}>
                  <Input
                    value={config.code}
                    onChange={(e) => update("code", e.target.value.toLowerCase())}
                    placeholder="ke"
                    maxLength={8}
                  />
                </Field>
                <Field label="Flag emoji" error={errorByPath["flag"]}>
                  <Input
                    value={config.flag}
                    onChange={(e) => update("flag", e.target.value)}
                    placeholder="🇰🇪"
                    maxLength={8}
                  />
                </Field>
                <Field label="Context label" error={errorByPath["contextLabel"]}>
                  <Input
                    value={config.contextLabel}
                    onChange={(e) => update("contextLabel", e.target.value)}
                    placeholder="Urban informal services"
                    maxLength={80}
                  />
                </Field>
                <Field label="Language code (BCP-47)" error={errorByPath["languageCode"]}>
                  <Input
                    value={config.languageCode}
                    onChange={(e) => update("languageCode", e.target.value)}
                    placeholder="sw"
                  />
                </Field>
                <Field label="Language name" error={errorByPath["languageName"]}>
                  <Input
                    value={config.languageName}
                    onChange={(e) => update("languageName", e.target.value)}
                    placeholder="Kiswahili"
                  />
                </Field>
                <Field
                  label="Local greeting"
                  error={errorByPath["localGreeting"]}
                  className="sm:col-span-2"
                >
                  <Input
                    value={config.localGreeting}
                    onChange={(e) => update("localGreeting", e.target.value)}
                    placeholder="Karibu! Welcome."
                  />
                </Field>
              </div>
            </Card>

            <Card className="space-y-4 p-5">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Demo persona (used by "Try as ___")
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Name" error={errorByPath["persona.name"]}>
                  <Input
                    value={config.persona.name}
                    onChange={(e) => updatePersona("name", e.target.value)}
                    placeholder="Wanjiru"
                  />
                </Field>
                <Field label="Age" error={errorByPath["persona.age"]}>
                  <Input
                    type="number"
                    min={14}
                    max={35}
                    value={config.persona.age}
                    onChange={(e) => updatePersona("age", Number(e.target.value) || 0)}
                  />
                </Field>
                <Field label="Location" error={errorByPath["persona.location"]} className="sm:col-span-2">
                  <Input
                    value={config.persona.location}
                    onChange={(e) => updatePersona("location", e.target.value)}
                    placeholder="Kibera, Nairobi"
                  />
                </Field>
                <Field label="Education" error={errorByPath["persona.education"]} className="sm:col-span-2">
                  <Input
                    value={config.persona.education}
                    onChange={(e) => updatePersona("education", e.target.value)}
                    placeholder="KCSE Form 4"
                  />
                </Field>
                <Field label="Languages" error={errorByPath["persona.languages"]} className="sm:col-span-2">
                  <Input
                    value={config.persona.languages}
                    onChange={(e) => updatePersona("languages", e.target.value)}
                    placeholder="Swahili, English, Sheng"
                  />
                </Field>
                <Field
                  label="Informal experience"
                  error={errorByPath["persona.informalExperience"]}
                  className="sm:col-span-2"
                >
                  <Textarea
                    value={config.persona.informalExperience}
                    onChange={(e) => updatePersona("informalExperience", e.target.value)}
                    rows={3}
                  />
                </Field>
                <Field
                  label="Demonstrated competencies"
                  error={errorByPath["persona.competencies"]}
                  className="sm:col-span-2"
                >
                  <Textarea
                    value={config.persona.competencies}
                    onChange={(e) => updatePersona("competencies", e.target.value)}
                    rows={3}
                  />
                </Field>
              </div>
            </Card>

            <Card className="space-y-4 p-5">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Labor-market signals (≥2)
              </h2>
              {config.laborSignals.map((s, idx) => (
                <div key={idx} className="grid gap-3 rounded-md border border-border p-3 sm:grid-cols-2">
                  <Field label="Label" className="sm:col-span-2">
                    <Input value={s.labelKey} onChange={(e) => updateSignal(idx, { labelKey: e.target.value })} />
                  </Field>
                  <Field label="Value">
                    <Input value={s.value} onChange={(e) => updateSignal(idx, { value: e.target.value })} placeholder="83.6%" />
                  </Field>
                  <Field label="Year">
                    <Input
                      type="number"
                      min={1990}
                      max={2100}
                      value={s.year}
                      onChange={(e) => updateSignal(idx, { year: Number(e.target.value) || 0 })}
                    />
                  </Field>
                  <Field label="Source">
                    <Input value={s.source} onChange={(e) => updateSignal(idx, { source: e.target.value })} />
                  </Field>
                  <Field label="Source URL">
                    <Input
                      value={s.sourceUrl ?? ""}
                      onChange={(e) => updateSignal(idx, { sourceUrl: e.target.value })}
                    />
                  </Field>
                  <Field label="Interpretation" className="sm:col-span-2">
                    <Textarea
                      rows={2}
                      value={s.interpretation}
                      onChange={(e) => updateSignal(idx, { interpretation: e.target.value })}
                    />
                  </Field>
                  <div className="sm:col-span-2 flex justify-end">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setConfig((c) => ({
                          ...c,
                          laborSignals: c.laborSignals.filter((_, i) => i !== idx),
                        }))
                      }
                    >
                      <Trash2 className="mr-1.5 h-3.5 w-3.5" /> Remove
                    </Button>
                  </div>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setConfig((c) => ({
                    ...c,
                    laborSignals: [
                      ...c.laborSignals,
                      {
                        labelKey: "",
                        value: "",
                        year: 2023,
                        source: "",
                        sourceUrl: "",
                        interpretation: "",
                      },
                    ],
                  }))
                }
              >
                + Add signal
              </Button>
            </Card>

            <Card className="space-y-4 p-5">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Automation calibration
              </h2>
              <p className="text-xs text-muted-foreground">
                Multipliers applied to Frey-Osborne probabilities per ISCO major
                group. {">"}1 = higher local risk, {"<"}1 = lower. 1.0 = US baseline.
              </p>
              <div className="grid gap-2 sm:grid-cols-3">
                {(["1","2","3","4","5","6","7","8","9"] as const).map((g) => (
                  <div key={g} className="flex items-center gap-2 rounded-md border border-border p-2">
                    <span className="w-16 text-xs text-muted-foreground">Group {g}</span>
                    <Input
                      type="number"
                      step={0.05}
                      min={0.1}
                      max={3}
                      value={config.automationCalibration[g] ?? 1}
                      onChange={(e) => updateCalibration(g, Number(e.target.value) || 1)}
                      className="h-8"
                    />
                  </div>
                ))}
              </div>
            </Card>

            <Card className="space-y-3 p-5">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                2025–2035 outlook
              </h2>
              <Textarea
                rows={4}
                value={config.trajectoryNote}
                onChange={(e) => update("trajectoryNote", e.target.value)}
              />
              {errorByPath["trajectoryNote"] && (
                <p className="text-xs text-destructive">{errorByPath["trajectoryNote"]}</p>
              )}
            </Card>
          </TabsContent>

          <TabsContent value="json" className="mt-4 space-y-4">
            <Card className="space-y-3 p-5">
              <h2 className="text-sm font-semibold">Paste a JSON config</h2>
              <p className="text-xs text-muted-foreground">
                Match the schema shown on the right. Use the Download button to
                grab the current form state as a starting template.
              </p>
              <Textarea
                rows={14}
                value={pasteJson}
                onChange={(e) => setPasteJson(e.target.value)}
                placeholder='{"code":"ke","country":"Kenya", ...}'
                className="font-mono text-xs"
              />
              {pasteError && (
                <p className="rounded-md border border-destructive/30 bg-destructive/5 p-2 text-xs text-destructive">
                  {pasteError}
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                <Button type="button" onClick={handlePasteImport} disabled={!pasteJson.trim()}>
                  Load into form
                </Button>
                <label className="inline-flex">
                  <input
                    type="file"
                    accept="application/json,.json"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleFileUpload(f);
                    }}
                  />
                  <span className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-3 text-sm font-medium hover:bg-muted">
                    <Upload className="h-4 w-4" /> Upload .json
                  </span>
                </label>
              </div>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Right column: validation status + custom list */}
        <div className="space-y-4">
          <Card className="p-5">
            <h3 className="text-sm font-semibold">Validation</h3>
            {validation.success ? (
              <p className="mt-2 text-sm text-emerald-600 dark:text-emerald-400">
                ✓ Config is valid. Save to use it.
              </p>
            ) : (
              <ul className="mt-2 space-y-1 text-xs text-destructive">
                {errors.slice(0, 8).map((e, i) => (
                  <li key={i}>
                    <span className="font-mono">{e.path.join(".") || "root"}</span> — {e.message}
                  </li>
                ))}
                {errors.length > 8 && <li>· …and {errors.length - 8} more</li>}
              </ul>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              <Button onClick={handleSave} disabled={!validation.success} size="sm">
                Save & switch <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={handleDownload}>
                <Download className="mr-1.5 h-3.5 w-3.5" /> Download JSON
              </Button>
            </div>
          </Card>

          <Card className="p-5">
            <h3 className="text-sm font-semibold">Your custom contexts</h3>
            {customs.length === 0 ? (
              <p className="mt-2 text-xs text-muted-foreground">
                None yet. Custom configs persist on this device.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {customs.map((c) => (
                  <li
                    key={c.code}
                    className="flex items-center justify-between gap-2 rounded-md border border-border bg-card p-2.5"
                  >
                    <div className="flex items-center gap-2 overflow-hidden">
                      <span>{c.flag}</span>
                      <div className="overflow-hidden">
                        <p className="truncate text-sm font-medium">{c.country}</p>
                        <p className="truncate text-xs text-muted-foreground">{c.contextLabel}</p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeCustomCountry(c.code)}
                      title={`Remove ${c.country}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold">Why this matters</h3>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              No login. No backend. Adding a country = filling this form. The same
              config powers the youth view, the policymaker view, and the raw JSON
              shown on the Infrastructure page.
            </p>
            <Badge variant="secondary" className="mt-3 font-normal">
              Schema: src/configs/schema.ts
            </Badge>
            <Link
              to="/infrastructure"
              search={(prev: Record<string, unknown>) => ({ ...prev, country: config.code || "gh" })}
              className="mt-3 block text-xs font-medium text-primary hover:underline"
            >
              See the active raw config →
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  error,
  children,
  className,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <Label className="text-xs">{label}</Label>
      <div className="mt-1.5">{children}</div>
      {error && <p className="mt-1 text-[11px] text-destructive">{error}</p>}
    </div>
  );
}
