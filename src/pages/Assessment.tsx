import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageWrapper } from '@/components/layout/PageWrapper';
import ADSSQuestionnaire, { AssessmentResult } from '@/components/assessment/ADSSQuestionnaire';
import AssessmentResults from '@/components/assessment/AssessmentResults';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ClipboardList, Heart, Shield, Clock } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const Assessment = () => {
  const [hasStarted, setHasStarted] = useState(false);
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [showPreviousResult, setShowPreviousResult] = useState(false);

  const { hasCompletedAssessment, completeAssessment, user } = useAuth();
  const navigate = useNavigate();

  /* ---------- Restore previous assessment ---------- */
  useEffect(() => {
    if (!user) return;

    const savedResult = localStorage.getItem(
      `hopehello_assessment_result_${user.id}`
    );

    if (savedResult) {
      setResult(JSON.parse(savedResult));
      setShowPreviousResult(true);
    }
  }, [user]);

  /* ---------- COMPLETE ASSESSMENT ---------- */
  const handleComplete = async (newResult: AssessmentResult) => {
    if (!user) return;

    // Save locally per user
    localStorage.setItem(
      `hopehello_assessment_result_${user.id}`,
      JSON.stringify(newResult)
    );

    setResult(newResult);
    setHasStarted(false);
    setShowPreviousResult(false);

    // ✅ FIXED BACKEND SUBMIT (NO TYPE ERRORS)
    await completeAssessment({
      totalScore: newResult.totalScore,
      severity: (newResult as any).severity,
      primaryConcern: (newResult as any).primaryConcern,
      stressScore: (newResult as any).stressScore,
      anxietyScore: (newResult as any).anxietyScore,
      depressionScore: (newResult as any).depressionScore,
      mindfulnessScore: (newResult as any).mindfulnessScore,
    });

    if (!hasCompletedAssessment) {
      navigate('/');
    }
  };

  /* ---------- RETAKE ---------- */
  const handleRetake = () => {
    setResult(null);
    setHasStarted(true);
    setShowPreviousResult(false);

    if (user) {
      localStorage.removeItem(
        `hopehello_assessment_result_${user.id}`
      );
    }
  };

  const handleStartNew = () => {
    setHasStarted(true);
    setShowPreviousResult(false);
  };

  /* ---------- SHOW RESULTS ---------- */
  if (result && !hasStarted) {
    return (
      <PageWrapper>
        <div className="container mx-auto px-4 py-8 max-w-2xl">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-display font-bold text-foreground mb-2">
              Your Assessment Results
            </h1>
            <p className="text-muted-foreground">
              Completed on{' '}
              {new Date((result as any).completedAt).toLocaleDateString()}
            </p>
          </div>

          <AssessmentResults
            result={result}
            onRetake={handleRetake}
          />
        </div>
      </PageWrapper>
    );
  }

  /* ---------- SHOW QUESTIONNAIRE ---------- */
  if (hasStarted) {
    return (
      <PageWrapper>
        <div className="container mx-auto px-4 py-8">
          <ADSSQuestionnaire onComplete={handleComplete} />
        </div>
      </PageWrapper>
    );
  }

  /* ---------- INTRO SCREEN ---------- */
  return (
    <PageWrapper>
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="text-center mb-8 animate-fade-in-up">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <ClipboardList className="w-10 h-10 text-primary" />
          </div>

          <h1 className="text-3xl font-display font-bold text-foreground mb-4">
            Mental Wellness Assessment
          </h1>

          <p className="text-muted-foreground text-lg">
            Take a few minutes to help us understand how you're feeling.
            Your answers help personalize your Hello Hope experience.
          </p>
        </div>

        {showPreviousResult && result && (
          <Card className="mb-6 border-primary/20 bg-primary/5 animate-fade-in-up">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-foreground">
                    You've completed this assessment before
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Last taken:{' '}
                    {new Date((result as any).completedAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    onClick={() => setShowPreviousResult(false)}
                  >
                    View Results
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleStartNew}
                  >
                    Retake
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-4 mb-8">
          <Card>
            <CardContent className="pt-6 flex gap-4">
              <Heart className="w-6 h-6 text-hope-lavender" />
              <div>
                <h3 className="font-semibold">Personalized Support</h3>
                <p className="text-sm text-muted-foreground">
                  Questions adapt to your responses.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6 flex gap-4">
              <Shield className="w-6 h-6 text-hope-sage" />
              <div>
                <h3 className="font-semibold">Private & Confidential</h3>
                <p className="text-sm text-muted-foreground">
                  Your responses are stored securely.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6 flex gap-4">
              <Clock className="w-6 h-6 text-hope-peach" />
              <div>
                <h3 className="font-semibold">Takes 3–5 Minutes</h3>
                <p className="text-sm text-muted-foreground">
                  A brief questionnaire that makes a difference.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="text-center">
          <Button
            variant="hope"
            size="lg"
            onClick={handleStartNew}
          >
            Begin Assessment
          </Button>
        </div>
      </div>
    </PageWrapper>
  );
};

export default Assessment;
