/**
 * Validates normalized metric body composition inputs and returns
 * per-field error translation keys for inline display (no alert()).
 */
export function validateBodyData(metricData) {
  const errors = {};

  const requiredFields = ['age', 'height', 'weight', 'neck', 'waist'];
  if (metricData.gender === 'female') {
    requiredFields.push('hip');
  }

  for (const field of requiredFields) {
    const val = metricData[field];
    if (val === '' || val === null || val === undefined || Number.isNaN(val)) {
      errors[field] = 'errRequired';
    } else if (val <= 0) {
      errors[field] = 'errPositive';
    }
  }

  if (!errors.age && (metricData.age < 10 || metricData.age > 120)) {
    errors.age = 'errAgeRange';
  }
  if (!errors.height && (metricData.height < 100 || metricData.height > 250)) {
    errors.height = 'errHeightRange';
  }
  if (!errors.weight && (metricData.weight < 25 || metricData.weight > 300)) {
    errors.weight = 'errWeightRange';
  }
  if (!errors.neck && (metricData.neck < 20 || metricData.neck > 70)) {
    errors.neck = 'errNeckRange';
  }
  if (!errors.waist && (metricData.waist < 40 || metricData.waist > 200)) {
    errors.waist = 'errWaistRange';
  }
  if (
    metricData.gender === 'female' &&
    !errors.hip &&
    (metricData.hip < 50 || metricData.hip > 200)
  ) {
    errors.hip = 'errHipRange';
  }

  if (metricData.gender === 'male' && !errors.waist && !errors.neck) {
    if (metricData.waist <= metricData.neck) {
      errors.waist = 'errWaistGtNeck';
    }
  }

  if (
    metricData.gender === 'female' &&
    !errors.waist &&
    !errors.hip &&
    !errors.neck
  ) {
    if (metricData.waist + metricData.hip <= metricData.neck) {
      errors.waist = 'errFemaleLog';
    }
  }

  return {
    success: Object.keys(errors).length === 0,
    errors
  };
}
