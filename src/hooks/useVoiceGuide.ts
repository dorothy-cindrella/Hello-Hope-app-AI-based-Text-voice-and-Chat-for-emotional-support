import { useRef } from "react";

export function useVoiceGuide() {
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const speak = (text: string) => {
    if (!window.speechSynthesis) return;

    window?.speechSynthesis?.cancel()

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.85;
    utterance.pitch = 1;
    utterance.volume = 1;

    // Optional: choose a calmer voice if available
   const voices = window?.speechSynthesis?.getVoices?.() || [];
    const preferred = voices.find(v =>
      v.name.toLowerCase().includes("female") ||
      v.name.toLowerCase().includes("calm")
    );
    if (preferred) utterance.voice = preferred;

    utteranceRef.current = utterance;
    window?.speechSynthesis?.speak?.(utterance);
  };

  const stop = () => {
    window?.speechSynthesis?.cancel();
  };

  return { speak, stop };
}
