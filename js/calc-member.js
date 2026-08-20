// 회원상담 자동계산 — 엑셀 "회원상담_자동계산_요청항목ver3.xlsx" 수식 1:1 이식
// (BMI · WHR · BMR(미플린-세인트 지어) · TDEE · 목표체중 · 목표 도달기간)

function calcBMI(weightKg, heightCm) {
  return weightKg / Math.pow(heightCm / 100, 2);
}

function calcWHR(waistCm, hipCm) {
  return waistCm / hipCm;
}

// sex: "남" | "여"
function calcBMR(sex, weightKg, heightCm, age) {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === "남" ? base + 5 : base - 161;
}

function activityBurn(bmr, pal) {
  return bmr * (pal - 1);
}

// TEF비율 기본 10% (설정 시트 기준)
function calcTEF(intakeKcal, tefRatio = 0.1) {
  return intakeKcal * tefRatio;
}

function calcTDEE(bmr, activityBurnVal, tefVal) {
  return bmr + activityBurnVal + tefVal;
}

function energyBalance(intakeKcal, tdeeVal) {
  return intakeKcal - tdeeVal;
}

// 제지방량 미입력 시 체중×(1-체지방률)로 대체 계산
function resolveLBM(weightKg, bodyFatPct, lbmInput) {
  if (Number.isFinite(lbmInput) && lbmInput > 0) return lbmInput;
  return weightKg * (1 - bodyFatPct / 100);
}

function goalWeight(lbm, goalBodyFatPct) {
  return lbm / (1 - goalBodyFatPct / 100);
}

// kcal_per_kg 기본 7700 (설정 시트 기준, 상담용 근사치)
function caloriesToGoal(weightKg, goalWeightKg, kcalPerKg = 7700) {
  return Math.max(0, (weightKg - goalWeightKg) * kcalPerKg);
}

// fixed_daily_deficit 기본 500kcal/일 (설정 시트 기준)
function daysToGoal(caloriesNeeded, dailyDeficit = 500) {
  return caloriesNeeded / dailyDeficit;
}

function weeksToGoal(caloriesNeeded, dailyDeficit = 500) {
  return caloriesNeeded / dailyDeficit / 7;
}
