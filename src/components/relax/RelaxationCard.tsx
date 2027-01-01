import { useEffect, useRef, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, Pause, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";

// -------------------- Types --------------------

interface RelaxationTechnique {
  id: string;
  title: string;
  description: string;
  duration: string;
  icon: string;
  color: "sage" | "lavender" | "coral" | "sky";
  steps?: string[];
}

interface RelaxationCardProps {
  technique: RelaxationTechnique;
}

// ✅ FIX: Give calm fixed time per step (not 25 min divided)
const STEP_DURATION_MS = 25000; // 25 seconds per step

// -------------------- Component --------------------

export function RelaxationCard({ technique }: RelaxationCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [ambientOn, setAmbientOn] = useState(true);

  const ambientRef = useRef<HTMLAudioElement | null>(null);
  const stepTimerRef = useRef<NodeJS.Timeout | null>(null);

  // -------------------- Voice --------------------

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
    utterance.lang = "en-US";

    const setPreferredVoice = (voices: SpeechSynthesisVoice[]) => {
      const preferred = voices.find(
        (v) =>
          v.name.toLowerCase().includes("female") ||
          v.name.toLowerCase().includes("calm")
      );
      if (preferred) utterance.voice = preferred;
    };

    const voices = window.speechSynthesis.getVoices();

    if (voices.length > 0) {
      setPreferredVoice(voices);
      window.speechSynthesis.speak(utterance);
    } else {
      window.speechSynthesis.onvoiceschanged = () => {
        const loadedVoices = window.speechSynthesis.getVoices();
        setPreferredVoice(loadedVoices);
        window.speechSynthesis.speak(utterance);
      };
    }
  };

  const stopVoice = () => {
    window?.speechSynthesis?.cancel();
  };

  // -------------------- Ambient Sound --------------------

  const startAmbient = () => {
    if (!ambientRef.current || !ambientOn) return;
    ambientRef.current.volume = 0.25;
    ambientRef.current.loop = true;
    ambientRef.current.play().catch(() => {});
  };

  const stopAmbient = () => {
    if (!ambientRef.current) return;
    ambientRef.current.pause();
    ambientRef.current.currentTime = 0;
  };

  // -------------------- Step Timer --------------------

  const clearStepTimer = () => {
    if (stepTimerRef.current) {
      clearTimeout(stepTimerRef.current);
      stepTimerRef.current = null;
    }
  };

  // -------------------- Effects --------------------

  useEffect(() => {
    if (!isPlaying || !technique.steps) return;

    speak(technique.steps[currentStep]);
  }, [currentStep, isPlaying, technique.steps]);

  useEffect(() => {
    if (!isPlaying || !technique.steps) return;

    if (currentStep >= technique.steps.length - 1) {
      setIsPlaying(false);
      stopAmbient();
      clearStepTimer();
      return;
    }

    clearStepTimer();

    // ✅ Now moves every 25 seconds
    stepTimerRef.current = setTimeout(() => {
      setCurrentStep((s) => s + 1);
    }, STEP_DURATION_MS);

    return clearStepTimer;
  }, [currentStep, isPlaying, technique.steps]);

  useEffect(() => {
    if (isPlaying) {
      startAmbient();
    } else {
      stopVoice();
      stopAmbient();
      clearStepTimer();
    }
  }, [isPlaying, ambientOn]);

  useEffect(() => {
    return () => {
      clearStepTimer();
      stopVoice();
      stopAmbient();
    };
  }, []);

  // -------------------- Handlers --------------------

  const handleToggle = () => {
    if (isExpanded) {
      clearStepTimer();
      stopVoice();
      stopAmbient();
      setIsPlaying(false);
      setCurrentStep(0);
    }
    setIsExpanded(!isExpanded);
  };

  const handlePlayPause = () => {
    if (!technique.steps) return;

    if (isPlaying) {
      clearStepTimer();
      stopVoice();
      stopAmbient();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
    }
  };

  const handleReset = () => {
    clearStepTimer();
    stopVoice();
    stopAmbient();
    setCurrentStep(0);
    setIsPlaying(false);
  };

  // -------------------- Styling --------------------

  const colorClasses = {
    sage: "from-hope-sage-light to-hope-sage/20 border-hope-sage/30",
    lavender:
      "from-hope-lavender-light to-hope-lavender/20 border-hope-lavender/30",
    coral: "from-hope-coral/10 to-hope-coral/5 border-hope-coral/30",
    sky: "from-hope-sky/10 to-hope-sky/5 border-hope-sky/30",
  };

  const iconColorClasses = {
    sage: "bg-hope-sage text-primary-foreground",
    lavender: "bg-hope-lavender text-primary-foreground",
    coral: "bg-hope-coral text-primary-foreground",
    sky: "bg-hope-sky text-primary-foreground",
  };

  // -------------------- Render --------------------

  return (
    <Card
      className={cn(
        "border overflow-hidden transition-all duration-500 cursor-pointer hover:shadow-card",
        `bg-gradient-to-br ${colorClasses[technique.color]}`,
        isExpanded && "ring-2 ring-primary/20"
      )}
      onClick={handleToggle}
    >
      <audio
  ref={ambientRef}
  src={`${import.meta.env.BASE_URL}sounds/ambient-calm.mp3`}
/>

      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <div
            className={cn(
              "w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shadow-soft transition-transform",
              iconColorClasses[technique.color],
              isExpanded && "scale-110"
            )}
          >
            {technique.icon}
          </div>

          <div className="flex-1">
            <h3 className="font-quicksand font-bold text-lg">
              {technique.title}
            </h3>
            <p className="text-sm text-muted-foreground mb-2">
              {technique.description}
            </p>
            <span className="text-xs bg-background/50 px-2 py-1 rounded-full">
              ⏱️ 20–25 min Guided Session
            </span>
          </div>
        </div>

        {isExpanded && technique.steps && (
          <div
            className="mt-6 pt-6 border-t border-border/50"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-4">
              <div className="flex gap-1">
                {technique.steps.map((_, i) => (
                  <div
                    key={i}
                    className={cn(
                      "h-1.5 flex-1 rounded-full",
                      i <= currentStep ? "bg-primary" : "bg-border"
                    )}
                  />
                ))}
              </div>

              <div className="bg-background/70 rounded-2xl p-4">
                <p className="text-xs text-muted-foreground">
                  Step {currentStep + 1} of {technique.steps.length}
                </p>
                <p className="font-medium">
                  {technique.steps[currentStep]}
                </p>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="calm"
                  size="sm"
                  onClick={handleReset}
                  className="flex-1"
                >
                  <RotateCcw className="w-4 h-4 mr-1" />
                  Reset
                </Button>

                <Button
                  variant="hope"
                  size="sm"
                  onClick={handlePlayPause}
                  className="flex-1"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-4 h-4 mr-1" /> Pause
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 mr-1" /> Play
                    </>
                  )}
                </Button>

                <Button
                  variant="hope"
                  size="sm"
                  onClick={() => setAmbientOn((v) => !v)}
                >
                  {ambientOn ? (
                    <Volume2 className="w-4 h-4" />
                  ) : (
                    <VolumeX className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}