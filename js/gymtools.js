/**
 * 1RM (One Rep Max) using Epley & Brzycki blended average
 */
export function calculate1RM(weight, reps) {
  if (!weight || weight <= 0 || !reps || reps < 1) {
    return { oneRm: 0, zones: [] };
  }

  const clampedReps = Math.min(15, Math.max(1, Math.round(reps)));
  let oneRm = weight;

  if (clampedReps > 1) {
    const epley = weight * (1 + clampedReps / 30);
    const brzycki = weight * (36 / (37 - clampedReps));
    oneRm = (epley + brzycki) / 2;
  }

  const zones = [
    { pct: 95, reps: '2', labelKey: 'rmZoneStrength', load: oneRm * 0.95 },
    { pct: 90, reps: '3–4', labelKey: 'rmZoneStrength', load: oneRm * 0.9 },
    { pct: 85, reps: '5–6', labelKey: 'rmZonePower', load: oneRm * 0.85 },
    { pct: 80, reps: '7–8', labelKey: 'rmZoneHypertrophy', load: oneRm * 0.8 },
    { pct: 75, reps: '9–10', labelKey: 'rmZoneHypertrophy', load: oneRm * 0.75 },
    { pct: 65, reps: '12–15', labelKey: 'rmZoneEndurance', load: oneRm * 0.65 }
  ];

  return { oneRm, zones };
}

/**
 * Daily Water Intake (Liters)
 * Baseline: 35 ml per kg body weight
 * Exercise bonus: ~0.6 L per 60 minutes of training
 * Climate/sweat adjustment: +0.0 / +0.4 / +0.8 L
 */
export function calculateWaterIntake(weightKg, workoutMinutes, climateBonusLiters) {
  const safeWeight = Math.max(25, Number(weightKg) || 70);
  const safeMins = Math.max(0, Number(workoutMinutes) || 0);
  const safeClimate = Math.max(0, Number(climateBonusLiters) || 0);

  const baseLiters = safeWeight * 0.035;
  const workoutLiters = (safeMins / 60) * 0.6;
  const totalLiters = baseLiters + workoutLiters + safeClimate;
  const glasses = Math.round((totalLiters * 1000) / 250);

  return {
    liters: totalLiters,
    glasses,
    fillPct: Math.min(100, Math.round((totalLiters / 5) * 100))
  };
}
