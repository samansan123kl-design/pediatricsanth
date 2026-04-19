import { GrowthData, LMSParameters } from './who-data';

export interface AssessmentResult {
  zScore: number;
  status: string;
  interpretation: string;
  percentile: number;
}

/**
 * Calculates Z-score using the LMS method:
 * Z = [ (y/M)^L - 1 ] / (L * S)
 */
export function calculateZScore(y: number, lms: LMSParameters): number {
  const { L, M, S } = lms;
  if (L === 0) {
    return Math.log(y / M) / S;
  }
  return (Math.pow(y / M, L) - 1) / (L * S);
}

/**
 * Approximate Z-score to Percentile conversion
 */
export function zToPercentile(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp(-z * z / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - p : p;
}

/**
 * Interpolates LMS parameters between two months
 */
export function interpolateLMS(month: number, data: GrowthData): LMSParameters {
  const months = Object.keys(data).map(Number).sort((a, b) => a - b);
  
  if (data[month]) return data[month];
  
  // Find bounds
  let lower = months[0];
  let upper = months[months.length - 1];
  
  if (month <= lower) return data[lower];
  if (month >= upper) return data[upper];
  
  for (let i = 0; i < months.length - 1; i++) {
    if (month > months[i] && month < months[i + 1]) {
      lower = months[i];
      upper = months[i + 1];
      break;
    }
  }
  
  const fraction = (month - lower) / (upper - lower);
  const lLow = data[lower];
  const lHigh = data[upper];
  
  return {
    L: lLow.L + fraction * (lHigh.L - lLow.L),
    M: lLow.M + fraction * (lHigh.M - lLow.M),
    S: lLow.S + fraction * (lHigh.S - lLow.S),
  };
}

export function getWeightForAgeStatus(z: number): { status: string; interpretation: string } {
  if (z < -3) return { status: 'Severely Underweight', interpretation: 'Severe acute or chronic malnutrition.' };
  if (z < -2) return { status: 'Underweight', interpretation: 'Moderate acute or chronic malnutrition.' };
  if (z > 2) return { status: 'High Weight', interpretation: 'Child may be overweight relative to age.' };
  return { status: 'Normal', interpretation: 'Weight is within the expected range for age.' };
}

export function getHeightForAgeStatus(z: number): { status: string; interpretation: string } {
  if (z < -3) return { status: 'Severely Stunted', interpretation: 'Chronic malnutrition or health issues.' };
  if (z < -2) return { status: 'Stunted', interpretation: 'Likely chronic malnutrition.' };
  if (z > 3) return { status: 'Tall', interpretation: 'Child is very tall for age.' };
  return { status: 'Normal', interpretation: 'Height is within the expected range for age.' };
}

export function getBMIStatus(z: number): { status: string; interpretation: string } {
  if (z < -3) return { status: 'Severely Wasted', interpretation: 'Medical emergency: severe acute malnutrition.' };
  if (z < -2) return { status: 'Wasted', interpretation: 'Acute malnutrition.' };
  if (z > 3) return { status: 'Obese', interpretation: 'Excessive weight for height.' };
  if (z > 2) return { status: 'Overweight', interpretation: 'High weight for height.' };
  if (z > 1) return { status: 'At risk of overweight', interpretation: 'Approaching higher end of normal range.' };
  return { status: 'Normal', interpretation: 'Weight is proportionate to height/length.' };
}

export function getMUACStatus(cm: number): { status: string; interpretation: string } {
  if (cm < 11.5) return { status: 'SAM (Red)', interpretation: 'Severe Acute Malnutrition. Urgent medical attention required.' };
  if (cm < 12.5) return { status: 'MAM (Yellow)', interpretation: 'Moderate Acute Malnutrition. Supplementary feeding recommended.' };
  return { status: 'Normal (Green)', interpretation: 'Mid-upper arm circumference is within healthy range.' };
}

export function getHCStatus(z: number): { status: string; interpretation: string } {
  if (z < -2) return { status: 'Microcephaly', interpretation: 'Head circumference is significantly below average.' };
  if (z > 2) return { status: 'Macrocephaly', interpretation: 'Head circumference is significantly above average.' };
  return { status: 'Normal', interpretation: 'Head circumference is within expected range for age.' };
}

export function getWeightForHeightStatus(z: number): { status: string; interpretation: string } {
  if (z < -3) return { status: 'Severely Wasted', interpretation: 'Severe acute malnutrition detected via WFH/WFL.' };
  if (z < -2) return { status: 'Wasted', interpretation: 'Moderate acute malnutrition detected via WFH/WFL.' };
  if (z > 3) return { status: 'Obese', interpretation: 'Weight is excessive for height.' };
  if (z > 2) return { status: 'Overweight', interpretation: 'High weight for height.' };
  return { status: 'Normal', interpretation: 'Weight is proportionate to height / length.' };
}
