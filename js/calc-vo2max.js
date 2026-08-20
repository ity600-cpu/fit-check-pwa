// 최대하 운동검사 VO2max 계산 — 엑셀 "최대하 운동검사 VO2max 자동 계산기.xlsx" 수식 1:1 이식

function walk1Mile({ weightKg, age, sex, timeMin, heartRate }) {
  const vo2max =
    132.853 -
    0.1692 * weightKg -
    0.3877 * age +
    6.315 * sex -
    3.2649 * timeMin -
    0.1565 * heartRate;
  return { vo2max, see: 5.0 };
}

function runWalk1_5Mile({ timeMin }) {
  const vo2max = 3.5 + 483 / timeMin;
  return { vo2max, see: null };
}

function cooper12Min({ distanceM }) {
  const vo2max = (distanceM - 504.9) / 44.73;
  return { vo2max, see: null };
}

function walk6Min({ distanceM, age, weightKg, heightCm, heartRate, systolicBp }) {
  const rpp = (systolicBp * heartRate) / 1000;
  const vo2max =
    0.02 * distanceM -
    0.191 * age -
    0.07 * weightKg +
    0.09 * heightCm +
    0.26 * rpp +
    2.45;
  return { vo2max, rpp, see: 2.68 };
}
