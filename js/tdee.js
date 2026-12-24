export function calculateTDEE(bmrValue, activityFactor) {
  return bmrValue * activityFactor;
}

/**
 * Calculates Cutting, Maintenance, and Lean Bulking calorie targets
 * plus athletic macronutrient splits (Protein / Carbs / Fats).
 */
export function calculateGoalPlans(tdeeValue, weightKg) {
  const cuttingCal = Math.max(1200, Math.round(tdeeValue * 0.82));
  const maintainCal = Math.round(tdeeValue);
  const bulkingCal = Math.round(tdeeValue * 1.12);

  return {
    cutting: buildMacros(cuttingCal, weightKg, 2.2, 0.25, cuttingCal - maintainCal),
    maintenance: buildMacros(maintainCal, weightKg, 1.9, 0.27, 0),
    bulking: buildMacros(bulkingCal, weightKg, 2.0, 0.25, bulkingCal - maintainCal)
  };
}

function buildMacros(calories, weightKg, proteinPerKg, fatRatio, delta) {
  const proteinG = Math.round(Math.min((calories * 0.42) / 4, weightKg * proteinPerKg));
  const fatG = Math.round((calories * fatRatio) / 9);
  const remainingCal = Math.max(0, calories - proteinG * 4 - fatG * 9);
  const carbsG = Math.round(remainingCal / 4);

  const totalCal = proteinG * 4 + carbsG * 4 + fatG * 9 || 1;
  return {
    calories,
    delta,
    protein: { grams: proteinG, pct: Math.round(((proteinG * 4) / totalCal) * 100) },
    carbs: { grams: carbsG, pct: Math.round(((carbsG * 4) / totalCal) * 100) },
    fat: { grams: fatG, pct: Math.round(((fatG * 9) / totalCal) * 100) }
  };
}