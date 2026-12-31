
import React, { useState } from 'react';
import { API_BASE } from '@/config';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ChevronRight, ChevronLeft } from 'lucide-react';

type DomainType = 'stress' | 'anxiety' | 'depression' | 'mindfulness';

interface Question {
  id: string;
  text: string;
  domain: DomainType;
  options: { value: number; label: string }[];
}

export interface AssessmentResult {
  totalScore: number;
  maxScore: number;
  domainScores: Record<DomainType, number>;
  stressScore: number;
  anxietyScore: number;
  depressionScore: number;
  mindfulnessScore: number;
  severity: string;
  primaryConcern: string | null;
  completedAt: string;
}

interface Props {
  onComplete: (result: AssessmentResult) => void;
}

const baseOptions = [
  { value: 0, label: 'Not at all' },
  { value: 1, label: 'Sometimes' },
  { value: 2, label: 'Often' },
  { value: 3, label: 'Almost Always' },
];

const QUESTIONS: Question[] = [
  { id: 's1', domain: 'stress', text: 'I feel overwhelmed by academic or personal responsibilities.', options: baseOptions },
  { id: 's2', domain: 'stress', text: 'I find it difficult to relax even during free time.', options: baseOptions },
  { id: 's3', domain: 'stress', text: 'I feel tense or physically strained without clear reason.', options: baseOptions },
  { id: 's4', domain: 'stress', text: 'I get irritated easily over small matters.', options: baseOptions },
  { id: 's5', domain: 'stress', text: 'Stress affects my sleep or daily routine.', options: baseOptions },
  { id: 'a1', domain: 'anxiety', text: 'I feel nervous or anxious without knowing why.', options: baseOptions },
  { id: 'a2', domain: 'anxiety', text: 'I experience sudden feelings of panic or fear.', options: baseOptions },
  { id: 'a3', domain: 'anxiety', text: 'I worry excessively about future events.', options: baseOptions },
  { id: 'a4', domain: 'anxiety', text: 'I find it hard to stay calm in stressful situations.', options: baseOptions },
  { id: 'a5', domain: 'anxiety', text: 'Anxious thoughts make it hard for me to concentrate.', options: baseOptions },
  { id: 'd1', domain: 'depression', text: 'I feel sad or low most of the time.', options: baseOptions },
  { id: 'd2', domain: 'depression', text: 'I have lost interest in activities I once enjoyed.', options: baseOptions },
  { id: 'd3', domain: 'depression', text: 'I feel tired or lack energy even without much effort.', options: baseOptions },
  { id: 'd4', domain: 'depression', text: 'I feel worthless or blame myself unnecessarily.', options: baseOptions },
  { id: 'd5', domain: 'depression', text: 'I struggle to find motivation to complete tasks.', options: baseOptions },
  { id: 'm1', domain: 'mindfulness', text: 'When I’m walking, I deliberately notice the sensations of my body moving.', options: baseOptions },
  { id: 'm2', domain: 'mindfulness', text: 'I perceive my feelings and emotions without having to react to them.', options: baseOptions },
  { id: 'm3', domain: 'mindfulness', text: 'I watch my feelings without getting lost in them.', options: baseOptions },
  { id: 'm4', domain: 'mindfulness', text: 'I pay attention to sensations, such as the wind in my hair or sun on my face.', options: baseOptions },
  { id: 'm5', domain: 'mindfulness', text: 'In difficult situations, I can pause without immediately reacting.', options: baseOptions },
];

const ADSSQuestionnaire: React.FC<Props> = ({ onComplete }) => {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [selected, setSelected] = useState<number | null>(null);

  const question = QUESTIONS[index];
  const progress = ((index + 1) / QUESTIONS.length) * 100;

  const handleNext = () => {
    if (selected === null) return;

    const updated = { ...answers, [question.id]: selected };
    setAnswers(updated);
    setSelected(null);

    if (index === QUESTIONS.length - 1) {
      finish(updated);
    } else {
      setIndex(index + 1);
    }
  };

  const handleBack = () => {
    if (index === 0) return;
    const prev = QUESTIONS[index - 1];
    setIndex(index - 1);
    setSelected(answers[prev.id] ?? null);
  };

  const finish = async (finalAnswers: Record<string, number>) => {
    let total = 0;
    const domainScores: Record<DomainType, number> = {
      stress: 0,
      anxiety: 0,
      depression: 0,
      mindfulness: 0,
    };

    QUESTIONS.forEach(q => {
      const value = finalAnswers[q.id] ?? 0;
      total += value;
      domainScores[q.domain] += value;
    });

    const maxScore = QUESTIONS.length * 3;

    let severity = "minimal";
    if (total >= 45) severity = "severe";
    else if (total >= 35) severity = "moderately-severe";
    else if (total >= 25) severity = "moderate";
    else if (total >= 15) severity = "mild";

    const sorted = Object.entries(domainScores).sort((a, b) => b[1] - a[1]);
    const primaryConcern = sorted[0][1] > 0 ? sorted[0][0] : null;

    const result: AssessmentResult = {
      totalScore: total,
      maxScore,
      domainScores,
      stressScore: domainScores.stress,
      anxietyScore: domainScores.anxiety,
      depressionScore: domainScores.depression,
      mindfulnessScore: domainScores.mindfulness,
      severity,
      primaryConcern,
      completedAt: new Date().toISOString(),
    };

    // Save only after full completion
    const userId = localStorage.getItem("user_id");

    if (userId) {
      try {
        const response = await fetch(`${API_BASE}/adss/submit`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            user_id: parseInt(userId),
            totalScore: result.totalScore,
            severity: result.severity,
            primaryConcern: result.primaryConcern,
            stressScore: result.stressScore,
            anxietyScore: result.anxietyScore,
            depressionScore: result.depressionScore,
            mindfulnessScore: result.mindfulnessScore,
          }),
        });

        if (!response.ok) {
          console.error("Failed to save assessment result");
          return;
        }

      } catch (error) {
        console.error("Error saving assessment:", error);
        return;
      }
    }

    // Complete only after successful save
    onComplete(result);
  };

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{question.domain.toUpperCase()} ASSESSMENT</CardTitle>
        <CardDescription>
          Question {index + 1} of {QUESTIONS.length}
        </CardDescription>
        <Progress value={progress} />
      </CardHeader>

      <CardContent className="space-y-6">
        <p className="text-lg font-medium">{question.text}</p>

        {question.options.map(o => (
          <button
            key={o.value}
            onClick={() => setSelected(o.value)}
            className={`w-full p-4 rounded-xl border transition ${
              selected === o.value ? 'border-primary bg-primary/10' : ''
            }`}
          >
            {o.label}
          </button>
        ))}

        <div className="flex justify-between pt-4">
          <Button variant="ghost" onClick={handleBack} disabled={index === 0}>
            <ChevronLeft className="w-4 h-4" /> Back
          </Button>
          <Button onClick={handleNext} disabled={selected === null}>
            {index === QUESTIONS.length - 1 ? 'Complete' : 'Next'}
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default ADSSQuestionnaire;
