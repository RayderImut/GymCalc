export function calculateBMI(weightKg, heightCm) {
  const meter = heightCm / 100;
  return weightKg / (meter * meter);
}

export function getBMIStatus(value) {
  if (value < 18.5) return 'Underweight';
  if (value < 25) return 'Normal';
  if (value < 30) return 'Overweight';
  return 'Obese';
}

export function calculateIdealWeightRange(heightCm) {
  const meter = heightCm / 100;
  const minKg = 18.5 * meter * meter;
  const maxKg = 24.9 * meter * meter;
  return { minKg, maxKg };
}

export function calculateWHtR(waistCm, heightCm) {
  const ratio = waistCm / heightCm;
  let statusKey = 'whtrHealthy';
  if (ratio < 0.42) statusKey = 'whtrSlim';
  else if (ratio < 0.5) statusKey = 'whtrHealthy';
  else if (ratio < 0.58) statusKey = 'whtrElevated';
  else statusKey = 'whtrHigh';
  return { ratio, statusKey };
}