import {
  calculateBMI,
  getBMIStatus,
  calculateIdealWeightRange,
  calculateWHtR
} from './bmi.js';
import { calculateBMR } from './bmr.js';
import { calculateTDEE, calculateGoalPlans } from './tdee.js';
import { calculateBodyFat, getBodyFatStatus } from './bodyfat.js';

export const KG_TO_LBS = 2.20462262;
export const CM_TO_IN = 0.393700787;

export function toMetric(rawData, unit) {
  if (unit === 'imperial') {
    return {
      gender: rawData.gender,
      age: rawData.age,
      height: rawData.height / CM_TO_IN,
      weight: rawData.weight / KG_TO_LBS,
      neck: rawData.neck / CM_TO_IN,
      waist: rawData.waist / CM_TO_IN,
      hip: rawData.hip / CM_TO_IN,
      activity: rawData.activity
    };
  }
  return { ...rawData };
}

export function calculateAllMetrics(metricData) {
  const bmiValue = calculateBMI(metricData.weight, metricData.height);
  const bmiStatus = getBMIStatus(bmiValue);
  const idealWeight = calculateIdealWeightRange(metricData.height);
  const whtr = calculateWHtR(metricData.waist, metricData.height);

  const bmrValue = calculateBMR(
    metricData.gender,
    metricData.weight,
    metricData.height,
    metricData.age
  );
  const tdeeValue = calculateTDEE(bmrValue, metricData.activity);
  const goalPlans = calculateGoalPlans(tdeeValue, metricData.weight);

  const bodyfatValue = calculateBodyFat(
    metricData.gender,
    metricData.height,
    metricData.neck,
    metricData.waist,
    metricData.hip
  );
  const bodyfatStatus = getBodyFatStatus(bodyfatValue, metricData.gender);

  return {
    gender: metricData.gender,
    age: metricData.age,
    weightKg: metricData.weight,
    heightCm: metricData.height,
    bmi: bmiValue,
    bmiStatus,
    idealWeight,
    whtr,
    bmr: bmrValue,
    tdee: tdeeValue,
    goalPlans,
    bodyfat: bodyfatValue,
    bodyfatStatus
  };
}