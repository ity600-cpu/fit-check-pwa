// 회원상담 심박/VO2max/칼로리 계산 — 엑셀 "회원상담_심박_VO2max_자동계산.xlsx" 수식 1:1 이식

function tanakaHRmax(age) {
  return 208 - 0.7 * age;
}

function heartRateReserve(hrmax, rhr) {
  return hrmax - rhr;
}

function karvonenTargetHR(rhr, hrrVal, intensityPct) {
  return rhr + (intensityPct / 100) * hrrVal;
}

function cooperVO2max(distance12MinM) {
  return (distance12MinM - 504.9) / 44.73;
}

// a-vO2diff 가정값 0.15 (설정 시트 기준)
function estimatedStrokeVolume(vo2max, weightKg, hrmax, avO2diff = 0.15) {
  return (vo2max * weightKg) / (hrmax * avO2diff);
}

// 산소 1L 소비 ≈ 5kcal (혼합식 기준, 설정 시트 kcal_per_L_O2)
function vo2CaloriesPerMin(vo2max, weightKg, kcalPerLO2 = 5) {
  return ((vo2max * weightKg) / 1000) * kcalPerLO2;
}

function calories30MinAt50Pct(vo2max, weightKg, kcalPerLO2 = 5) {
  return (((vo2max * weightKg) / 1000) * 0.5) * kcalPerLO2 * 30;
}
