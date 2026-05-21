export function calculateBurnRate({ errorBudgetMinutes, consumedMinutes, windowMinutes }) {
  if (errorBudgetMinutes <= 0 || windowMinutes <= 0) {
    throw new Error("errorBudgetMinutes and windowMinutes must be positive");
  }
  const expectedConsumption = errorBudgetMinutes * (windowMinutes / (30 * 24 * 60));
  return Number((consumedMinutes / Math.max(expectedConsumption, 0.0001)).toFixed(2));
}

export function severityFromBurnRate(burnRate) {
  if (burnRate >= 14) return "SEV1";
  if (burnRate >= 6) return "SEV2";
  if (burnRate >= 2) return "SEV3";
  return "SEV4";
}
