export interface ProfileInputs {
  sex: 'male' | 'female';
  dob?: string;
  ageManual?: number;
  heightCm: number;
  weightKg: number;
  activityMultiplier: number;
  goal: 'bulk' | 'maintenance' | 'cut';
  adjustmentPercent: number;
}

export interface CalcResult {
  age: number;
  bmr: number;
  tdee: number;
  targetCalories: number;
  proteinG: number;
  carbsG: number;
  fatsG: number;
}

export function calculateAge(dob: string): number {
  const birth = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

export function calculateMacros(inputs: ProfileInputs): CalcResult {
  const age = inputs.dob
    ? calculateAge(inputs.dob)
    : inputs.ageManual ?? 25;

  // Mifflin St Jeor
  let bmr: number;
  if (inputs.sex === 'male') {
    bmr = 10 * inputs.weightKg + 6.25 * inputs.heightCm - 5 * age + 5;
  } else {
    bmr = 10 * inputs.weightKg + 6.25 * inputs.heightCm - 5 * age - 161;
  }

  const tdee = bmr * inputs.activityMultiplier;

  // Goal adjustment
  const targetCalories = Math.round(tdee * (1 + inputs.adjustmentPercent / 100));

  // Macro targets with clamping
  let proteinGPerKg = 2.0;
  let fatsGPerKg = 0.8;

  let proteinG = Math.round(proteinGPerKg * inputs.weightKg);
  let fatsG = Math.round(fatsGPerKg * inputs.weightKg);

  let proteinCal = proteinG * 4;
  let fatCal = fatsG * 9;
  let carbsCal = targetCalories - proteinCal - fatCal;

  // Clamp: reduce fats first, then protein
  if (carbsCal < 0) {
    fatsGPerKg = 0.6;
    fatsG = Math.round(fatsGPerKg * inputs.weightKg);
    fatCal = fatsG * 9;
    carbsCal = targetCalories - proteinCal - fatCal;

    if (carbsCal < 0) {
      proteinGPerKg = 1.6;
      proteinG = Math.round(proteinGPerKg * inputs.weightKg);
      proteinCal = proteinG * 4;
      carbsCal = targetCalories - proteinCal - fatCal;
    }
  }

  const carbsG = Math.max(0, Math.round(carbsCal / 4));

  return {
    age,
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    targetCalories,
    proteinG,
    carbsG,
    fatsG,
  };
}

export const ACTIVITY_LEVELS = [
  { value: 1.2, label: 'Sedentary (office job, little exercise)' },
  { value: 1.375, label: 'Light (1\u20133 days per week)' },
  { value: 1.55, label: 'Moderate (3\u20135 days per week)' },
  { value: 1.725, label: 'Very active (6\u20137 days per week)' },
  { value: 1.9, label: 'Athlete (twice daily training)' },
];

export const GOAL_ADJUSTMENTS: Record<string, number[]> = {
  bulk: [5, 10, 15],
  maintenance: [0],
  cut: [-5, -10, -15, -20, -25, -30, -35, -40],
};
