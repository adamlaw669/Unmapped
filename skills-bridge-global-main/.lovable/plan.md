# UNMAPPED: Skills Bridge

A configurable infrastructure layer that turns a young person's informal skills into a portable, explainable profile and an honest AI-readiness assessment — grounded in real World Bank / ILO / Frey-Osborne data, with a live country config toggle and a UI that switches into the country's official language.

## What we're building (judge-aligned)

- **Module 1 — Skills Signal Engine**: Free-text informal background → portable, ISCO-08-grounded profile that Amara can read and own.
- **Module 2 — AI Readiness & Displacement Risk Lens**: Frey-Osborne automation scores, calibrated per country context (informal vs. formal task mix), with durable + adjacent skills and a 2025–2035 trajectory note.
- **Visible econometric signals (≥2)**: informal employment %, youth unemployment / NEET, sector growth — surfaced as cards, not buried.
- **Policymaker view**: aggregate signals for the active country (same data, different framing).
- **Live country toggle**: Nigeria (urban informal) ↔ Ghana (Amara's context) ↔ India (rural agricultural). Switching reloads JSON config + swaps UI language.

## Pages

```text
/                  Landing — "Meet Amara", challenge framing, CTA into the tool
/profile           Youth view — input form → profile → risk lens → signals
/policymaker       Aggregate signals view for the active country
/infrastructure    Shows the raw JSON config for the active country (proves the "infra layer" claim)
/about             Honest limits, data sources, methodology
```

A persistent header has the country toggle (Nigeria 🇳🇬 / Ghana 🇬🇭 / India 🇮🇳) — the active country is stored in URL search params (`?country=ng`) so demo links are shareable and SSR-friendly.

## Country configs (JSON, hot-swappable)

`src/configs/{ng,gh,in}.json` — each contains:

- `country`, `flag`, `context_label` ("Urban Informal Economy")
- `language`: official language code (`en`, `hi`) + script
- `i18n`: dictionary of UI strings (form labels, section titles, button labels) — UI actually swaps when toggled
- `education_taxonomy`: local credential names + how they map to ISCED levels
- `labor_signals`: array of econometric cards with `{label, value, unit, year, source}` (real numbers from ILOSTAT / WDI)
- `automation_calibration`: multipliers per ISCO major group reflecting informal-economy task mix
- `opportunity_types`: which pathway labels to surface (formal job / self-employment / gig / training)
- `placeholder_examples`: localized "Amara"-style prefill button content

Adding a 4th country = drop in a new JSON file. No code changes. This is the demo's punchline.

## Skills Signal Engine (M1)

1. Youth fills a simple, mobile-friendly form: education level (dropdown driven by config taxonomy), languages, free-text informal experience, demonstrated competencies.
2. Server function calls Lovable AI Gateway (default `google/gemini-3-flash-preview`) with a tool-calling schema that forces structured JSON output:
   - `isco_major_group` (1–9)
   - `profile_title` (human-readable)
   - `transferable_skills[]`
   - `explanation` (plain-language paragraph in the active country's language)
   - `suggested_occupation_examples[]`
3. Profile renders as a clean, shareable card. "Why this profile?" expander shows the model's reasoning.

Honest framing built into the UI: "This profile is a starting point, not a credential."

## AI Readiness Lens (M2)

1. Match `isco_major_group` + occupation examples to **real Frey-Osborne automation probabilities** (CSV bundled in repo, sourced from the published dataset).
2. Apply per-country `automation_calibration` from JSON (e.g., Nigeria informal: ↑risk on routine manual, ↓risk on tasks requiring physical presence in low-infra contexts).
3. Show:
   - Risk gauge (0–100%) with the raw + calibrated numbers side-by-side (transparency)
   - **Durable skills** (LLM identifies which transferable skills survive automation)
   - **Adjacent resilient skills** (LLM suggests 3 reachable upskilling moves)
   - **2025–2035 trajectory note** — short paragraph informed by Wittgenstein-style projection text loaded from config (we cite the source; we don't fake the dataset)

## Visible econometric signals

Rendered as a row of cards on the profile page **and** as the main view of the policymaker page. Pulled from the active country config — every value carries `source` + `year` labels so judges can see the provenance immediately. Examples for Nigeria: Informal employment ~92.6% (ILO), NEET (15–24) ~21% (WDI), Wage & salaried workers % (modeled ILO).

## Localization that actually works

- Country toggle sets `?country=` in the URL.
- A small `useT()` hook reads `i18n` from the active config and returns translated strings.
- Hindi (Devanagari) for India, English with Hausa/Twi accent strings for Nigeria/Ghana (English remains the official language for both, but we add localized greetings + form hints to make the swap visibly meaningful).
- The "Amara Example" prefill button loads a context-appropriate persona per country (Amara in Ghana, Chinedu in Nigeria, Priya in rural India).

## Honest-about-limits surface

The `/about` page (and a persistent footer line) explicitly states:
- Frey-Osborne is US-occupation-derived; our calibration is heuristic, not validated.
- Econometric values are real and cited but reflect last-available year, not real-time.
- Profile is suggestive, not a credential.
- Module 3 matching is intentionally out of scope for this prototype.

Judges reward this; weak entries hide it.

## Demo flow (60 seconds)

1. Land on `/`, click "Try as Amara" → `/profile?country=gh`
2. Pre-filled Amara story → click Analyze → profile + risk + signals appear (~3s)
3. Switch country toggle to India → UI strings shift to Hindi, signals + calibration update live, no reload
4. Click `/policymaker` → aggregate view of active country
5. Click `/infrastructure` → show the raw JSON. "This is all that changes to support a new country."

## Technical notes (for the curious)

- **Stack**: TanStack Start (already set up), Tailwind, shadcn components (cards, badges, dialog, tabs)
- **AI**: Lovable AI Gateway via a server function — `google/gemini-3-flash-preview` for mapping (fast, cheap, plenty good), tool-calling for structured output. Lovable Cloud will be enabled to provision `LOVABLE_API_KEY`.
- **Data**: Frey-Osborne CSV + ISCO-08 major group excerpt bundled under `src/data/` (loaded at build time, not fetched at runtime — keeps the demo bulletproof on flaky wifi).
- **State**: country selection via URL search params (`zodValidator`) so the demo is shareable and SSR works.
- **Deployment**: Lovable's built-in publish — the preview URL is the live URL.

## Out of scope (intentional)

- Full opportunity matching engine (Module 3) — replaced by the visible signals strip.
- Auth, accounts, persistence — Amara doesn't sign in for a demo.
- Multi-language UI beyond the 3 demo countries.
- Real-time data API integrations (we bundle cited snapshots; the README explains how a real deployment would wire ILOSTAT API).
