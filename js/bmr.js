/**
 * Mifflin-St Jeor Equation for Basal Metabolic Rate (kcal/day)
 */
export function calculateBMR(gender, weightKg, heightCm, age) {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return gender === 'male' ? base + 5 : base - 161;
}