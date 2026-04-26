/**
 * YarnGPT TTS proxy.
 *
 * YarnGPT (https://yarngpt.ai) is a Nigerian-built text-to-speech model with
 * authentic Nigerian accents (Yoruba, Igbo, Hausa, Nigerian English voices).
 * We use it to read the form prompts aloud so users with limited literacy can
 * still complete their skills profile.
 *
 * The endpoint returns raw audio bytes (mp3 by default). We base64-encode and
 * return them as JSON so the browser can play via a data URI — TanStack Start
 * server functions return JSON, not raw streams.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const VOICES = [
  "Idera",
  "Emma",
  "Zainab",
  "Osagie",
  "Wura",
  "Jude",
  "Chinenye",
  "Tayo",
  "Regina",
  "Femi",
  "Adaora",
  "Umar",
  "Mary",
  "Nonso",
  "Remi",
  "Adam",
] as const;

const speakInputSchema = z.object({
  text: z.string().min(1).max(1500),
  // Free-form so country configs can map their own preferred voice without
  // a code change. We validate against the known voice list below and fall
  // back to "Idera" if it's unknown.
  voice: z.string().min(1).max(40).optional(),
});

export interface SpeakResult {
  /** base64-encoded mp3 — play via `data:audio/mpeg;base64,...`. */
  audioContent: string;
  voice: string;
}

export const speakText = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => speakInputSchema.parse(data))
  .handler(async ({ data }): Promise<SpeakResult> => {
    const apiKey = process.env.YARNGPT_API_KEY;
    if (!apiKey) {
      throw new Error(
        "YARNGPT_API_KEY is not configured. Add it in project secrets to enable voice prompts.",
      );
    }

    const requestedVoice =
      data.voice && VOICES.includes(data.voice as (typeof VOICES)[number])
        ? data.voice
        : "Idera";

    const res = await fetch("https://yarngpt.ai/api/v1/tts", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text: data.text,
        voice: requestedVoice,
        response_format: "mp3",
      }),
    });

    if (!res.ok) {
      const status = res.status;
      const body = await res.text().catch(() => "");
      console.error("YarnGPT TTS error", status, body.slice(0, 300));
      if (status === 401 || status === 403) {
        throw new Error(
          "YarnGPT rejected the API key. Check it's still valid in your project secrets.",
        );
      }
      if (status === 429) {
        throw new Error("YarnGPT is rate-limiting right now. Try again in a moment.");
      }
      throw new Error(`YarnGPT TTS error (${status}). Please retry.`);
    }

    // Buffer is available in the Worker runtime via nodejs_compat. Avoid
    // String.fromCharCode(...new Uint8Array) — that crashes on large audio.
    const buf = await res.arrayBuffer();
    const audioContent = Buffer.from(buf).toString("base64");
    return { audioContent, voice: requestedVoice };
  });
