import { useRef } from "react";

export function useVoiceGuide() {
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const speak = (text: string) => {
    if (!("speechSynthesis" in window)) {
      console.log("❌ Speech synthesis not supported");
      return;
    }

    console.log("🗣️ Speaking:", text);

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.85;
    utterance.pitch = 1;
    utterance.volume = 1;
    utterance.lang = "en-US"; // ✅ IMPORTANT

    // 🔥 FIX: wait for voices to load
    let voices = window.speechSynthesis.getVoices();

    if (!voices.length) {
      window.speechSynthesis.onvoiceschanged = () => {
        voices = window.speechSynthesis.getVoices();
        setVoice(voices, utterance);
        window.speechSynthesis.speak(utterance);
      };
    } else {
      setVoice(voices, utterance);
      window.speechSynthesis.speak(utterance);
    }

    utteranceRef.current = utterance;
  };

  const setVoice = (voices: SpeechSynthesisVoice[], utterance: SpeechSynthesisUtterance) => {
    const preferred = voices.find(v =>
      v.name.toLowerCase().includes("female") ||
      v.name.toLowerCase().includes("calm")
    );
    if (preferred) utterance.voice = preferred;
  };

  const stop = () => {
    window.speechSynthesis.cancel();
  };

  return { speak, stop };
}