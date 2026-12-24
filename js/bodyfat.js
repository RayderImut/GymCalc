/**
 * Hodgdon & Beckett (US Navy) Metric Body Fat Percentage Formula (cm)
 * Male:   495 / (1.0324 - 0.19077 * log10(waist - neck) + 0.15456 * log10(height)) - 450
 * Female: 495 / (1.29579 - 0.35004 * log10(waist + hip - neck) + 0.22100 * log10(height)) - 450
 */
export function calculateBodyFat(gender, heightCm, neckCm, waistCm, hipCm = 0) {
  let result;

  if (gender === 'male') {
    const diff = waistCm - neckCm;
    if (diff <= 0) return NaN;
    result =
      495 /
        (1.0324 -
          0.19077 * Math.log10(diff) +
          0.15456 * Math.log10(heightCm)) -
      450;
  } else {
    const diff = waistCm + hipCm - neckCm;
    if (diff <= 0) return NaN;
    result =
      495 /
        (1.29579 -
          0.35004 * Math.log10(diff) +
          0.221 * Math.log10(heightCm)) -
      450;
  }

  return Math.max(3, Math.min(60, result));
}

/**
 * Gender-specific ACE Body Fat Categories
 */
export function getBodyFatStatus(value, gender) {
  if (gender === 'female') {
    if (value < 14) return 'Essential';
    if (value < 21) return 'Athlete';
    if (value < 25) return 'Fit';
    if (value < 32) return 'Average';
    return 'High';
  }

  if (value < 6) return 'Essential';
  if (value < 14) return 'Athlete';
  if (value < 18) return 'Fit';
  if (value < 25) return 'Average';
  return 'High';
}