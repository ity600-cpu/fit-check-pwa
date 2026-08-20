// 통합 1RM 계산 — 엑셀 "통합_1RM_계산기_Lombardi_OConner_Epley_Brzycki_Mayhew.xlsx" 수식 1:1 이식

function lombardi(weight, reps) {
  return weight * Math.pow(reps, 0.1);
}
function oconner(weight, reps) {
  return weight * (1 + 0.025 * reps);
}
function epley(weight, reps) {
  return weight * (1 + reps / 30);
}
function brzycki(weight, reps) {
  return weight / (1.0278 - 0.0278 * reps);
}
function mayhew(weight, reps) {
  return (100 * weight) / (52.2 + 41.9 * Math.exp(-0.055 * reps));
}

function calcAll1RM(weight, reps) {
  const l = lombardi(weight, reps);
  const o = oconner(weight, reps);
  const e = epley(weight, reps);
  const b = brzycki(weight, reps);
  const m = mayhew(weight, reps);
  const avgEB = (e + b) / 2;
  const avg5 = (l + o + e + b + m) / 5;
  return { lombardi: l, oconner: o, epley: e, brzycki: b, mayhew: m, avgEB, avg5 };
}

// method: 'lombardi' | 'oconner' | 'epley' | 'brzycki' | 'mayhew' | 'avgEB' | 'avg5'
function pickSelected1RM(results, method) {
  return results[method];
}

function trainingPercents(oneRM) {
  return [50, 60, 70, 75, 80, 85, 90, 95].map((pct) => ({
    pct,
    weight: (oneRM * pct) / 100,
  }));
}
