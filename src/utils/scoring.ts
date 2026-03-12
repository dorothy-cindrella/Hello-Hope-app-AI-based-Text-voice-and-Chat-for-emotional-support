export function getStressLevel(score: number) {
  if (score <= 2) return "Low";
  if (score <= 4) return "Below Average";
  if (score <= 8) return "Average";
  if (score <= 11) return "Above Average";
  return "High";
}

export function getAnxietyLevel(score: number) {
  if (score <= 3) return "Low";
  if (score <= 8) return "Below Average";
  if (score <= 12) return "Average";
  if (score <= 16) return "Above Average";
  return "High";
}

export function getDepressionLevel(score: number) {
  if (score <= 2) return "Low";
  if (score <= 5) return "Below Average";
  if (score <= 9) return "Average";
  if (score <= 12) return "Above Average";
  return "High";
}
