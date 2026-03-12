export type MentalState = {
  stress: number;
  anxiety: number;
  depression: number;
};

export function getRecommendation(state: MentalState) {
  if (state.stress >= 9) {
    return {
      type: "Stress",
      technique: "Progressive Muscle Relaxation",
      message: "Your stress level is high. Let’s relax your body step by step."
    };
  }

  if (state.anxiety >= 13) {
    return {
      type: "Anxiety",
      technique: "Deep Breathing & Grounding",
      message: "Your anxiety seems high. Let’s slow down your breathing."
    };
  }

  if (state.depression >= 10) {
    return {
      type: "Depression",
      technique: "Motivational Reflection + Light Activity",
      message: "You may be feeling low. Let’s start with something small and positive."
    };
  }

  return {
    type: "General",
    technique: "Mindfulness Meditation",
    message: "You're doing okay. Let’s maintain your balance."
  };
}
