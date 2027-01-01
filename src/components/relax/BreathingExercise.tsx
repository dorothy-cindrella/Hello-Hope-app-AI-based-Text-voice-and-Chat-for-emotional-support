import { useState, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, Pause, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";

type BreathPhase = "inhale" | "hold" | "exhale" | "rest";

interface PhaseConfig {
  label: string;
  duration: number;
  instruction: string;
}

const phases: Record<BreathPhase, PhaseConfig> = {
  inhale: { label: "Inhale", duration: 4, instruction: "Breathe in slowly" },
  hold: { label: "Hold", duration: 4, instruction: "Hold your breath" },
  exhale: { label: "Exhale", duration: 4, instruction: "Release slowly" },
  rest: { label: "Rest", duration: 2, instruction: "Relax" },
};

const phaseOrder: BreathPhase[] = ["inhale", "hold", "exhale", "rest"];

export function BreathingExercise() {
  const [isActive, setIsActive] = useState(false);
  const [currentPhase, setCurrentPhase] = useState<BreathPhase>("inhale");
  const [timeLeft, setTimeLeft] = useState(phases.inhale.duration);
  const [cycleCount, setCycleCount] = useState(0);
  const [voiceEnabled, setVoiceEnabled] = useState(true);

const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);  const audioRef = useRef<HTMLAudioElement | null>(null);

  /* 🎧 Select calm female voice */
  const getFemaleVoice = () => {
    const voices = window?.speechSynthesis?.getVoices?.() || [];
    return (
      voices.find(
        (v) =>
          v.lang.startsWith("en") &&
          v.name.toLowerCase().includes("female")
      ) ||
      voices.find((v) => v.lang.startsWith("en")) ||
      null
    );
  };

  /* 🔊 Speak instruction */
  const speak = (text: string) => {
    if (!voiceEnabled || !("speechSynthesis" in window)) return;

    console.log("🗣️ Speaking:", text);

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.85;
    utterance.pitch = 1;
    utterance.volume = 1;
    utterance.lang = "en-US";

    const applyVoiceAndSpeak = () => {
      const voice = getFemaleVoice();
      if (voice) {
        utterance.voice = voice;
      }
      window.speechSynthesis.speak(utterance);
    };

    const voices = window.speechSynthesis.getVoices();

    if (voices.length > 0) {
      applyVoiceAndSpeak();
    } else {
      window.speechSynthesis.onvoiceschanged = () => {
        applyVoiceAndSpeak();
      };
    }
  };

  /* ⏱️ Breathing timer */
  useEffect(() => {
    if (!isActive) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      window?.speechSynthesis?.cancel();
      audioRef.current?.pause();
      return;
    }

    speak(phases[currentPhase].instruction);

    if (audioRef.current) {
      audioRef.current.play().catch(() => {});
    }

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          const next =
            phaseOrder[(phaseOrder.indexOf(currentPhase) + 1) % phaseOrder.length];

          setCurrentPhase(next);

          if (next === "inhale") {
            setCycleCount((c) => c + 1);
          }

          return phases[next].duration;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isActive, currentPhase, voiceEnabled]);

  /* 🔁 Reset */
  const handleReset = () => {
    setIsActive(false);
    setCurrentPhase("inhale");
    setTimeLeft(phases.inhale.duration);
    setCycleCount(0);
    window?.speechSynthesis?.cancel();
    audioRef.current?.pause();
    if (audioRef.current) audioRef.current.currentTime = 0;
  };

  const circleScale =
    currentPhase === "inhale" || currentPhase === "hold" ? 1.2 : 1;

  return (
    <Card className="border-0 shadow-card bg-gradient-to-br from-hope-sage-light to-hope-lavender-light">
      <CardContent className="p-8 text-center">
        {/* 🎵 Background Sound */}
        <audio
          ref={audioRef}
          loop
          src={`${import.meta.env.BASE_URL}sounds/breathing.mp3`}
        />

        <h3 className="text-2xl font-bold mb-2">🌬️ Guided Breathing</h3>
        <p className="text-muted-foreground mb-6">
          Visual + Voice Relaxation Exercise
        </p>

        {/* Circle */}
        <div className="relative flex justify-center mb-8">
          <div
            className="absolute w-48 h-48 rounded-full transition-all duration-1000"
            style={{ transform: `scale(${circleScale})` }}
          />
          <div
            className="w-40 h-40 rounded-full gradient-hope flex items-center justify-center shadow-glow transition-all duration-1000"
            style={{ transform: `scale(${circleScale})` }}
          >
            <div className="text-primary-foreground">
              <p className="text-4xl font-bold">{timeLeft}</p>
              <p>{phases[currentPhase].label}</p>
            </div>
          </div>
        </div>

        {/* Instruction */}
        <p className="text-lg mb-4">
          {isActive ? phases[currentPhase].instruction : "Press start"}
        </p>

        {cycleCount > 0 && (
          <p className="text-sm text-muted-foreground mb-4">
            Cycles completed: {cycleCount}
          </p>
        )}

        {/* Controls */}
        <div className="flex justify-center gap-3 flex-wrap">
          <Button onClick={handleReset} variant="calm">
            <RotateCcw className="w-4 h-4 mr-2" /> Reset
          </Button>

          <Button onClick={() => setIsActive(!isActive)} variant="hope">
            {isActive ? <Pause /> : <Play />}
            {isActive ? "Pause" : "Start"}
          </Button>

          <Button
            variant="outline"
            onClick={() => setVoiceEnabled((v) => !v)}
          >
            {voiceEnabled ? <Volume2 /> : <VolumeX />}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}