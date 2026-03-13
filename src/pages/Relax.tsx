import { useEffect, useState } from "react";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { BreathingExercise } from "@/components/relax/BreathingExercise";
import { RelaxationCard } from "@/components/relax/RelaxationCard";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";

/* -------------------- Types -------------------- */

type DomainType =
  | "depression"
  | "stress"
  | "anxiety"
  | "mindfulness";

interface DomainScore {
  score: number;
  maxScore: number;
  severity: string;
}

interface AssessmentSummary {
  primaryConcern: DomainType;
  totalScore: number;
  maxTotalScore: number;
  severity: string;
  domainScores: Record<DomainType, DomainScore>;
  completedAt?: string;
}

interface RelaxationTechnique {
  id: string;
  title: string;
  description: string;
  duration: string;
  icon: string;
  color: "sage" | "lavender" | "coral" | "sky";
  domains: DomainType[];
  steps: string[];
}

/* -------------------- Relaxation Techniques -------------------- */

const allRelaxationTechniques: RelaxationTechnique[] = [
  {
    id: "box-breathing",
    title: "Box Breathing",
    description: "A grounding technique using equal counts for breathing phases",
    duration: "20–25 min",
    icon: "🌬️",
    color: "sky",
    domains: ["stress", "anxiety"],
    steps: [
      "Sit comfortably and close your eyes.",
      "Inhale slowly for 4 counts.",
      "Hold your breath gently for 4 counts.",
      "Exhale slowly for 4 counts.",
      "Hold again for 4 counts.",
      "Repeat this cycle calmly for several minutes.",
      "Focus on your breath rhythm.",
      "Allow thoughts to pass without reacting.",
      "Continue steady breathing.",
      "End by taking three deep calming breaths.",
    ],
  },
  {
    id: "progressive-relaxation",
    title: "Progressive Muscle Relaxation",
    description: "Systematically relax each muscle group",
    duration: "20–25 min",
    icon: "💪",
    color: "lavender",
    domains: ["stress", "depression"],
    steps: [
      "Lie down comfortably.",
      "Tense your toes for 5 seconds, then release.",
      "Move to calves and relax them.",
      "Tense thighs, then release slowly.",
      "Relax abdomen and chest.",
      "Release shoulders and arms.",
      "Relax neck and jaw.",
      "Soften facial muscles.",
      "Notice full-body relaxation.",
      "Rest quietly for a few minutes.",
    ],
  },
  {
    id: "guided-visualization",
    title: "Guided Visualization",
    description: "Create a peaceful safe mental space",
    duration: "20–25 min",
    icon: "🌅",
    color: "coral",
    domains: ["anxiety", "depression"],
    steps: [
      "Sit or lie comfortably.",
      "Close your eyes and breathe deeply.",
      "Imagine a peaceful natural place.",
      "Visualize details — colors, sounds, smells.",
      "Feel calmness spreading in your body.",
      "Walk slowly in your imagined space.",
      "Focus on soothing sensations.",
      "Release worries gently.",
      "Stay in this calm place.",
      "Return slowly by opening your eyes.",
    ],
  },
  {
    id: "body-scan",
    title: "Body Scan Meditation",
    description: "Develop mindful body awareness",
    duration: "20–25 min",
    icon: "🧘",
    color: "lavender",
    domains: ["mindfulness", "stress"],
    steps: [
      "Lie down in a quiet place.",
      "Bring awareness to your feet.",
      "Notice sensations without judgment.",
      "Move attention slowly upward.",
      "Observe legs and hips.",
      "Focus on abdomen and chest.",
      "Notice arms and shoulders.",
      "Relax neck and head.",
      "Observe full body together.",
      "End with gratitude for your body.",
    ],
  },
  {
    id: "yogamithra",
    title: "Yogamithra Deep Practice",
    description: "Structured yogic relaxation for inner balance",
    duration: "20–25 min",
    icon: "🕉️",
    color: "sage",
    domains: ["mindfulness", "depression", "anxiety", "stress"],
    steps: [
      "Sit in a calm upright posture.",
      "Chant OM slowly three times.",
      "Practice slow diaphragmatic breathing.",
      "Do gentle neck rotations.",
      "Perform seated spinal stretch.",
      "Practice alternate nostril breathing.",
      "Close eyes and meditate on breath.",
      "Observe thoughts without attachment.",
      "Visualize inner light at heart center.",
      "End session with gratitude and slow breathing.",
    ],
  },
];

/* -------------------- Helpers -------------------- */

const domainLabels: Record<DomainType, string> = {
  depression: "Depression",
  stress: "Stress",
  anxiety: "Anxiety",
  mindfulness: "Mindfulness",
};

const PIE_COLORS: Record<DomainType, string> = {
  depression: "#f87171",
  stress: "#fbbf24",
  anxiety: "#60a5fa",
  mindfulness: "#34d399",
};

/* -------------------- Component -------------------- */

const Relax = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [primaryConcern, setPrimaryConcern] =
    useState<DomainType>("mindfulness");

  const [assessmentSummary, setAssessmentSummary] =
    useState<AssessmentSummary | null>(null);

  const [personalizedTechniques, setPersonalizedTechniques] =
    useState<RelaxationTechnique[]>([]);

  /* ---------- Load Assessment ---------- */

  useEffect(() => {
    if (!user) return;

  const savedResult = localStorage.getItem(
   `hopehello_assessment_result_${user.id}`
 );

if (!savedResult) return;

let result;

try {
  result = JSON.parse(savedResult);
} catch (error) {
  console.error("Invalid assessment data", error);
  return;
}

    const scores: Record<DomainType, number> = {
      depression: result.depressionScore || 0,
      stress: result.stressScore || 0,
      anxiety: result.anxietyScore || 0,
      mindfulness: result.mindfulnessScore || 0,
    };

    // 🔥 Detect highest score automatically
    const highestDomain = (Object.keys(scores) as DomainType[]).reduce(
      (a, b) => (scores[a] > scores[b] ? a : b)
    );

    setPrimaryConcern(highestDomain);

    const formattedDomainScores: Record<DomainType, DomainScore> = {
      depression: { score: scores.depression, maxScore: 60, severity: result.severity },
      stress: { score: scores.stress, maxScore: 60, severity: result.severity },
      anxiety: { score: scores.anxiety, maxScore: 60, severity: result.severity },
      mindfulness: { score: scores.mindfulness, maxScore: 60, severity: "positive" },
    };

    setAssessmentSummary({
      primaryConcern: highestDomain,
      totalScore: result.totalScore || 0,
      maxTotalScore: 240,
      severity: result.severity || "minimal",
      domainScores: formattedDomainScores,
      completedAt: result.completedAt,
    });
  }, [user]);

  /* ---------- Strict Personalization ---------- */

  useEffect(() => {
    const relevant = allRelaxationTechniques.filter((t) =>
      t.domains.includes(primaryConcern)
    );

    // 🔥 ONLY show techniques of highest domain
    setPersonalizedTechniques(relevant);
  }, [primaryConcern]);

  /* ---------- Pie Chart Data ---------- */

  const pieData =
    assessmentSummary?.domainScores
      ? (["depression", "stress", "anxiety", "mindfulness"] as DomainType[]).map(
          (domain) => ({
            name: domainLabels[domain],
            value: assessmentSummary.domainScores[domain].score,
            key: domain,
          })
        )
      : [];

  /* ---------- UI ---------- */

  return (
    <PageWrapper>
      <div className="space-y-8">
        <div className="text-center">
          <h1 className="font-quicksand font-bold text-3xl md:text-4xl">
            Relaxation Center
          </h1>
          <p className="text-muted-foreground">
            Personalized exercises for your{" "}
            {domainLabels[primaryConcern]} journey
          </p>
        </div>

        {assessmentSummary && (
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="p-6">
              <h2 className="flex items-center gap-2 font-semibold mb-4">
                <AlertCircle className="h-5 w-5 text-primary" />
                Your ADSS Assessment Overview
              </h2>

              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      outerRadius={90}
                      label
                    >
                      {pieData.map((entry) => (
                        <Cell
                          key={entry.key}
                          fill={PIE_COLORS[entry.key]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        )}

        <BreathingExercise />

        <div className="flex justify-center">
          <button
            onClick={() => navigate("/calm-focus")}
            className="mt-4 px-6 py-3 rounded-xl bg-primary text-white font-medium hover:opacity-90 transition"
          >
            🧠 Play Calm Focus Game
          </button>
        </div>

        <div className="space-y-4">
          <h2 className="font-quicksand font-bold text-xl">
            Recommended for You
          </h2>

          <div className="grid gap-4 md:grid-cols-2">
            {personalizedTechniques.map((technique) => (
              <RelaxationCard
                key={technique.id}
                technique={technique}
              />
            ))}
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};

export default Relax;
