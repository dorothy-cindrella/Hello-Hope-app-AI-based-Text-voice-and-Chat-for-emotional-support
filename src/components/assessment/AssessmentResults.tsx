
import React, { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

import {
  CheckCircle2,
  MessageCircle,
  Leaf,
  Calendar,
  Heart,
  Activity,
  Shield,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { AssessmentResult } from "@/components/assessment/ADSSQuestionnaire";
import { API_BASE } from "@/config";

interface Props {
  result?: AssessmentResult;
  onRetake?: () => void;
}

const AssessmentResults: React.FC<Props> = ({
  result: passedResult,
  onRetake,
}) => {
  const navigate = useNavigate();

  const [result, setResult] = useState<AssessmentResult | null>(
    passedResult ?? null
  );

  const [loading, setLoading] = useState(!passedResult);

  useEffect(() => {
    if (passedResult) return;

    const fetchResult = async () => {
      const userId = localStorage.getItem("user_id");

      if (!userId) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `${API_BASE}/adss/get/${userId}`
        );

        if (!response.ok) {
          throw new Error("Failed to fetch assessment result");
        }

        const data = await response.json();

        if (data) {
          const mappedResult: AssessmentResult = {
            totalScore: data.total_score ?? 0,
            maxScore: 60,

            domainScores: {
              stress: data.stress_score ?? 0,
              anxiety: data.anxiety_score ?? 0,
              depression: data.depression_score ?? 0,
              mindfulness: data.mindfulness_score ?? 0,
            },

            stressScore: data.stress_score ?? 0,
            anxietyScore: data.anxiety_score ?? 0,
            depressionScore: data.depression_score ?? 0,
            mindfulnessScore: data.mindfulness_score ?? 0,

            severity: data.severity ?? "minimal",
            primaryConcern: data.primary_concern ?? null,

            completedAt:
              data.created_at ?? new Date().toISOString(),
          };

          setResult(mappedResult);
        }
      } catch (err) {
        console.error("Fetch result error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchResult();
  }, [passedResult]);

  if (loading) {
    return (
      <div className="text-center py-10 text-muted-foreground">
        Loading assessment result...
      </div>
    );
  }

  if (!result) {
    return (
      <div className="text-center py-10 text-muted-foreground">
        No assessment result found.
      </div>
    );
  }

  const percent =
    result.maxScore > 0
      ? (result.totalScore / result.maxScore) * 100
      : 0;

  const overallColors = {
    minimal: {
      border: "border-green-300",
      bg: "bg-green-50",
      title: "text-green-600",
      bar: "bg-green-600",
      iconBg: "bg-green-100",
      message:
        "Your responses suggest you're doing well overall. Keep up your self-care routine!",
    },

    mild: {
      border: "border-yellow-300",
      bg: "bg-yellow-50",
      title: "text-yellow-600",
      bar: "bg-yellow-500",
      iconBg: "bg-yellow-100",
      message: "You may be experiencing mild symptoms.",
    },

    moderate: {
      border: "border-yellow-400",
      bg: "bg-yellow-50",
      title: "text-yellow-700",
      bar: "bg-yellow-500",
      iconBg: "bg-yellow-100",
      message: "Your responses indicate moderate symptoms.",
    },

    "moderately-severe": {
      border: "border-red-400",
      bg: "bg-red-50",
      title: "text-red-600",
      bar: "bg-red-500",
      iconBg: "bg-red-100",
      message:
        "Professional support is strongly recommended based on your responses.",
    },

    severe: {
      border: "border-red-500",
      bg: "bg-red-50",
      title: "text-red-700",
      bar: "bg-red-600",
      iconBg: "bg-red-100",
      message:
        "Your responses indicate severe symptoms. Please seek professional help immediately.",
    },
  };

  const safeSeverity =
    overallColors[result.severity as keyof typeof overallColors]
      ? result.severity
      : "minimal";

  const config = overallColors[safeSeverity];

  const getBreakdownColor = (score: number) => {
    if (score === 0) return "bg-gray-300";
    if (score <= 5) return "bg-green-500";
    if (score <= 10) return "bg-yellow-500";
    return "bg-orange-500";
  };

  const getWidth = (score: number) => {
    if (!score || isNaN(score)) return "0%";
    return `${Math.min((score / 15) * 100, 100)}%`;
  };

  const recommendations: string[] = [];

  if (result.primaryConcern) {
    recommendations.push(
      `Focus on managing ${result.primaryConcern} with healthy coping techniques.`
    );
  }

  if (safeSeverity === "minimal") {
    recommendations.push(
      "Continue maintaining your healthy routine.",
      "Track your mood regularly.",
      "Engage in positive activities and hobbies."
    );
  }

  if (safeSeverity === "mild") {
    recommendations.push(
      "Practice breathing and relaxation exercises daily.",
      "Talk to Hope chatbot if feeling overwhelmed.",
      "Improve sleep and reduce screen time before bed."
    );
  }

  if (safeSeverity === "moderate") {
    recommendations.push(
      "Consider consulting a licensed therapist.",
      "Reduce stress triggers where possible.",
      "Use grounding techniques during anxious moments."
    );
  }

  if (
    safeSeverity === "moderately-severe" ||
    safeSeverity === "severe"
  ) {
    recommendations.push(
      "Professional therapy is strongly recommended.",
      "Reach out to trusted friends or family.",
      "Seek medical support if symptoms intensify."
    );
  }

  return (
    <div className="space-y-8">

      {/* Overall Card */}
      <Card className={`border ${config.border} ${config.bg}`}>
        <CardContent className="p-6 space-y-4">

          <div className="flex gap-4 items-start">
            <div className={`${config.iconBg} p-3 rounded-full`}>
              <CheckCircle2 className={`w-6 h-6 ${config.title}`} />
            </div>

            <div>
              <h3 className={`text-lg font-semibold ${config.title}`}>
                {safeSeverity === "minimal"
                  ? "Minimal Symptoms Overall"
                  : safeSeverity === "mild"
                  ? "Mild Symptoms Overall"
                  : safeSeverity === "moderate"
                  ? "Moderate Symptoms Overall"
                  : safeSeverity === "moderately-severe"
                  ? "Moderately Severe Symptoms"
                  : "Severe Symptoms"}
              </h3>

              <p className="text-sm text-gray-600 mt-1">
                {config.message}
              </p>
            </div>
          </div>

          <div className="flex justify-between text-sm mt-4">
            <span>Overall Score</span>
            <span>
              {result.totalScore} / {result.maxScore}
            </span>
          </div>

          <div className="w-full h-2 bg-gray-200 rounded-full">
            <div
              className={`h-2 rounded-full ${config.bar}`}
              style={{ width: `${percent}%` }}
            />
          </div>

        </CardContent>
      </Card>

      {/* Breakdown */}
      <Card>
        <CardContent className="p-6 space-y-6">

          <h3 className="font-semibold text-lg">
            Assessment Breakdown
          </h3>

          {[
            {
              label: "Depression",
              score: result.depressionScore,
              icon: <Heart className="w-4 h-4 text-blue-500" />,
            },
            {
              label: "Stress",
              score: result.stressScore,
              icon: <Activity className="w-4 h-4 text-orange-500" />,
            },
            {
              label: "Anxiety",
              score: result.anxietyScore,
              icon: <Shield className="w-4 h-4 text-purple-500" />,
            },
            {
              label: "Mindfulness",
              score: result.mindfulnessScore,
              icon: <Leaf className="w-4 h-4 text-green-500" />,
            },
          ].map((item, index) => (
            <div key={index}>

              <div className="flex justify-between text-sm mb-1">
                <span className="flex items-center gap-2">
                  {item.icon} {item.label}
                </span>

                <span>{item.score} / 15</span>
              </div>

              <div className="w-full h-2 bg-gray-200 rounded-full">
                <div
                  className={`h-2 rounded-full ${getBreakdownColor(item.score)}`}
                  style={{ width: getWidth(item.score) }}
                />
              </div>

            </div>
          ))}

        </CardContent>
      </Card>

      {/* Recommendations */}
      <Card>
        <CardContent className="p-6 space-y-4">

          <h3 className="font-semibold text-lg">
            Personalized Recommendations
          </h3>

          {recommendations.slice(0, 4).map((rec, index) => (
            <div
              key={index}
              className="bg-muted p-3 rounded-lg text-sm"
            >
              {rec}
            </div>
          ))}

        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex flex-wrap gap-3">

        <Button onClick={() => navigate("/chat")}>
          <MessageCircle className="w-4 h-4 mr-1" />
          Talk to Hope
        </Button>

        <Button
          variant="secondary"
          onClick={() => navigate("/relax")}
        >
          <Leaf className="w-4 h-4 mr-1" />
          Relaxation
        </Button>

        <Button
          variant="outline"
          onClick={() => navigate("/appointments")}
        >
          <Calendar className="w-4 h-4 mr-1" />
          Book Appointment
        </Button>

        {/* Retake Assessment Button */}
        <Button
          variant="destructive"
          onClick={() => {
            if (onRetake) {
              onRetake();
            } else {
              navigate("/assessment");
            }
          }}
        >
          Retake Assessment
        </Button>

      </div>

    </div>
  );
};

export default AssessmentResults;
