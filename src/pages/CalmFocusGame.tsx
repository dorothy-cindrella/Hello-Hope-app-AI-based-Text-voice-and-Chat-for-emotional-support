import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface Bubble {
  id: number;
  x: number;
  y: number;
  isTarget: boolean;
}

export default function CalmFocusGame() {
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [message, setMessage] = useState("Tap the highlighted circle");
  const [timeLeft, setTimeLeft] = useState(60);
  const [finished, setFinished] = useState(false);

  const correctSoundRef = useRef<HTMLAudioElement | null>(null);
  const wrongSoundRef = useRef<HTMLAudioElement | null>(null);
  const bgMusicRef = useRef<HTMLAudioElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number>();

  // ---------- INIT ----------
  useEffect(() => {
    correctSoundRef.current = new Audio(
      "https://assets.mixkit.co/sfx/preview/mixkit-soft-click-1125.mp3"
    );
    wrongSoundRef.current = new Audio(
      "https://assets.mixkit.co/sfx/preview/mixkit-light-tap-229.mp3"
    );

    // ✅ CORRECT PUBLIC PATH
    bgMusicRef.current = new Audio(
  `${import.meta.env.BASE_URL}sounds/giggly-bubbles.mp3`
);
    bgMusicRef.current.loop = true;
    bgMusicRef.current.volume = 0.25;

    generateBubbles();

    return () => {
      bgMusicRef.current?.pause();
      bgMusicRef.current = null;
    };
  }, []);

  // ---------- START MUSIC AFTER USER INTERACTION ----------
  const startMusic = () => {
    if (bgMusicRef.current && bgMusicRef.current.paused) {
      bgMusicRef.current.play().catch(() => {});
    }
  };

  // ---------- TIMER ----------
  useEffect(() => {
    if (timeLeft === 0) {
      setFinished(true);
      setTimeout(startConfettiRain, 200);
      bgMusicRef.current?.pause();
      return;
    }

    const timer = setTimeout(() => {
      setTimeLeft((t) => t - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [timeLeft]);

  // ---------- GAME LOGIC ----------
  const generateBubbles = () => {
    const targetIndex = Math.floor(Math.random() * 5);
    setBubbles(
      Array.from({ length: 5 }).map((_, i) => ({
        id: i,
        x: Math.random() * 250,
        y: Math.random() * 220,
        isTarget: i === targetIndex,
      }))
    );
  };

  const handleTap = (bubble: Bubble) => {
    startMusic();

    if (bubble.isTarget) {
      correctSoundRef.current!.currentTime = 0;
      correctSoundRef.current!.play();
      setMessage("Good focus 🌿");
      generateBubbles();
    } else {
      wrongSoundRef.current!.currentTime = 0;
      wrongSoundRef.current!.play();
      setMessage("Slow down… focus gently");
    }
  };

  // ---------- CONFETTI ----------
  const startConfettiRain = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = 320;
    canvas.height = 300;

    const colors = ["#86efac", "#a5b4fc", "#fcd34d", "#f9a8d4"];
    const particles: any[] = [];

    for (let i = 0; i < 160; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * -canvas.height,
        size: Math.random() * 6 + 4,
        speed: Math.random() * 2 + 1,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.y += p.speed;
        if (p.y > canvas.height) p.y = -10;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      });
      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    setTimeout(() => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }, 5000);
  };

  // ---------- UI ----------
  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 to-indigo-100">
      <Card className="w-[360px] rounded-2xl shadow-lg overflow-hidden">
        <CardHeader>
          <CardTitle className="text-center text-lg">
            🧠 Calm Focus Game
          </CardTitle>
          <p className="text-center text-sm text-muted-foreground">
            Time left: {timeLeft}s
          </p>
        </CardHeader>

        <CardContent className="relative h-[300px]">
          {!finished && (
            <>
              {bubbles.map((bubble) => (
                <div
                  key={bubble.id}
                  onClick={() => handleTap(bubble)}
                  className={`absolute rounded-full cursor-pointer
                    ${
                      bubble.isTarget
                        ? "bg-pink-400/70"
                        : "bg-purple-300/70"
                    }`}
                  style={{
                    width: 50,
                    height: 50,
                    left: bubble.x,
                    top: bubble.y,
                  }}
                />
              ))}

              <p className="absolute bottom-2 w-full text-center text-sm text-muted-foreground">
                {message}
              </p>
            </>
          )}

          {finished && (
            <div className="relative h-full flex flex-col items-center justify-center text-center gap-4">
              <canvas
                ref={canvasRef}
                className="absolute inset-0 pointer-events-none"
              />

              <p className="text-xl font-semibold text-green-600 z-10">
                Session complete 🌱
              </p>

              <p className="text-sm text-muted-foreground z-10 max-w-[220px]">
                Well Done! You practiced calm attention for one minute.
              </p>

              <Button
                className="z-10 rounded-full px-6 bg-emerald-500 hover:bg-emerald-600"
                onClick={() => window.history.back()}
              >
                Go Back
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
