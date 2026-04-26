/**
 * Small inline speaker button that reads a prompt aloud using YarnGPT
 * (Nigerian-built TTS with authentic local accents).
 *
 * Designed to sit next to a form Label so users with limited literacy can
 * tap and hear the question in a familiar voice.
 *
 * One audio element is shared across the page via a module-level ref so a
 * second button click cancels the previous playback — avoids overlapping
 * voices when a user taps multiple prompts in quick succession.
 */
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Volume2, Loader2, Square } from "lucide-react";
import { speakText } from "@/server/speak.functions";
import { useActiveCountry } from "@/hooks/useCountry";
import { cn } from "@/lib/utils";

let currentAudio: HTMLAudioElement | null = null;
const listeners = new Set<() => void>();

function stopCurrent() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
  for (const l of listeners) l();
}

interface SpeakButtonProps {
  /** Text to speak. Should be the same prompt the user reads on screen. */
  text: string;
  /** Optional override; otherwise uses the active country's preferred voice. */
  voice?: string;
  className?: string;
  /** Visible label for screen readers. */
  ariaLabel?: string;
}

export function SpeakButton({ text, voice, className, ariaLabel }: SpeakButtonProps) {
  const speak = useServerFn(speakText);
  const { config } = useActiveCountry();
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClick = async () => {
    if (playing) {
      stopCurrent();
      setPlaying(false);
      return;
    }

    setError(null);
    setLoading(true);
    try {
      // Stop any other speak button on the page first.
      stopCurrent();

      const chosenVoice = voice ?? config.voice ?? "Idera";
      const res = await speak({ data: { text, voice: chosenVoice } });

      const audio = new Audio(`data:audio/mpeg;base64,${res.audioContent}`);
      currentAudio = audio;

      const onEnd = () => {
        if (currentAudio === audio) currentAudio = null;
        setPlaying(false);
      };
      audio.addEventListener("ended", onEnd);
      audio.addEventListener("error", onEnd);

      // Subscribe to "stop everyone else" signals.
      const unsubscribe = () => {
        if (currentAudio !== audio) setPlaying(false);
      };
      listeners.add(unsubscribe);
      audio.addEventListener("ended", () => listeners.delete(unsubscribe));

      await audio.play();
      setPlaying(true);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Could not play audio.");
    } finally {
      setLoading(false);
    }
  };

  const Icon = loading ? Loader2 : playing ? Square : Volume2;

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      title={error ?? (playing ? "Stop" : "Listen")}
      aria-label={ariaLabel ?? (playing ? "Stop audio" : "Listen to this prompt")}
      className={cn(
        "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-primary",
        playing && "bg-primary/10 text-primary",
        error && "text-destructive",
        className,
      )}
    >
      <Icon className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
    </button>
  );
}
