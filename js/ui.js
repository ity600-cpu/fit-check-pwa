function fmt(n, digits = 2) {
  return Number.isFinite(n) ? n.toFixed(digits) : "-";
}

function num(el) {
  const v = parseFloat(el.value);
  return Number.isFinite(v) ? v : NaN;
}

// ---------- 탭 전환 ----------
function initTabs() {
  const tabBtns = document.querySelectorAll(".tab-btn");
  const panels = document.querySelectorAll(".tab-panel");

  function activate(tabId, pushHash = true) {
    tabBtns.forEach((b) => b.classList.toggle("active", b.dataset.tab === tabId));
    panels.forEach((p) => p.classList.toggle("hidden", p.id !== `tab-${tabId}`));
    if (pushHash) history.replaceState(null, "", `#${tabId}`);
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => activate(btn.dataset.tab));
  });

  const initial = (location.hash || "#cardio").slice(1);
  const valid = Array.from(tabBtns).some((b) => b.dataset.tab === initial);
  activate(valid ? initial : "cardio", false);
}

// ---------- Cardio: 최대하 운동검사(VO2max) + 회원상담(심박·VO2max·칼로리) ----------
function initCardio() {
  const methodSelect = document.getElementById("cardio-method");
  const forms = document.querySelectorAll("#tab-cardio .calc-form");
  const resultEl = document.getElementById("result-vo2max");
  const hrResultEl = document.getElementById("result-hr");

  function showForm(method) {
    forms.forEach((f) => f.classList.toggle("hidden", f.dataset.method !== method));
    const isHr = method === "hr";
    resultEl.classList.toggle("hidden", isHr);
    hrResultEl.classList.toggle("hidden", !isHr);
    resultEl.innerHTML = "";
    hrResultEl.innerHTML = "";
  }

  methodSelect.addEventListener("change", () => showForm(methodSelect.value));
  showForm(methodSelect.value);

  function renderResult(vo2max, extra) {
    if (!Number.isFinite(vo2max)) {
      resultEl.innerHTML = "";
      return;
    }
    resultEl.innerHTML = `
      <div class="result-card">
        <div class="result-label">최대산소섭취량 (VO2max)</div>
        <div class="result-value">${fmt(vo2max, 2)}<span class="unit">mL/kg/min</span></div>
        ${extra || ""}
      </div>`;
  }

  // 1마일 걷기
  const f1 = document.getElementById("form-mile1");
  f1.addEventListener("input", () => {
    const weightKg = num(document.getElementById("m1-weight"));
    const age = num(document.getElementById("m1-age"));
    const sex = num(document.getElementById("m1-sex"));
    const timeMin = num(document.getElementById("m1-time"));
    const heartRate = num(document.getElementById("m1-hr"));
    if ([weightKg, age, sex, timeMin, heartRate].some((v) => !Number.isFinite(v))) {
      resultEl.innerHTML = "";
      return;
    }
    const { vo2max, see } = walk1Mile({ weightKg, age, sex, timeMin, heartRate });
    renderResult(vo2max, `<div class="result-note">SEE(표준오차) ≈ ${see}</div>`);
  });

  // 1.5마일 달리기/걷기
  const f15 = document.getElementById("form-mile1_5");
  f15.addEventListener("input", () => {
    const timeMin = num(document.getElementById("m15-time"));
    if (!Number.isFinite(timeMin) || timeMin === 0) {
      resultEl.innerHTML = "";
      return;
    }
    const { vo2max } = runWalk1_5Mile({ timeMin });
    renderResult(vo2max);
  });

  // 12분 걷기/달리기 (쿠퍼)
  const fc12 = document.getElementById("form-cooper12");
  fc12.addEventListener("input", () => {
    const distanceM = num(document.getElementById("c12-distance"));
    if (!Number.isFinite(distanceM)) {
      resultEl.innerHTML = "";
      return;
    }
    const { vo2max } = cooper12Min({ distanceM });
    renderResult(vo2max);
  });

  // 6분 걷기
  const fw6 = document.getElementById("form-walk6");
  fw6.addEventListener("input", () => {
    const distanceM = num(document.getElementById("w6-distance"));
    const age = num(document.getElementById("w6-age"));
    const weightKg = num(document.getElementById("w6-weight"));
    const heightCm = num(document.getElementById("w6-height"));
    const heartRate = num(document.getElementById("w6-hr"));
    const systolicBp = num(document.getElementById("w6-sbp"));
    if ([distanceM, age, weightKg, heightCm, heartRate, systolicBp].some((v) => !Number.isFinite(v))) {
      resultEl.innerHTML = "";
      return;
    }
    const { vo2max, rpp, see } = walk6Min({ distanceM, age, weightKg, heightCm, heartRate, systolicBp });
    renderResult(
      vo2max,
      `<div class="result-note">RPP ≈ ${fmt(rpp, 2)} · SEE(표준오차) ≈ ${see}</div>`
    );
  });

  // 회원상담 (목표심박수 · VO2max · 칼로리)
  const fHr = document.getElementById("form-hr");
  fHr.addEventListener("input", () => {
    const age = num(document.getElementById("hr-age"));
    const weightKg = num(document.getElementById("hr-weight"));
    const rhr = num(document.getElementById("hr-rhr"));
    const distance12 = num(document.getElementById("hr-distance12"));
    const intensityPct = num(document.getElementById("hr-intensity"));

    if (![age, weightKg, rhr, distance12, intensityPct].every(Number.isFinite)) {
      hrResultEl.innerHTML = "";
      return;
    }

    const hrmax = tanakaHRmax(age);
    const hrrVal = heartRateReserve(hrmax, rhr);
    const targetHR = karvonenTargetHR(rhr, hrrVal, intensityPct);
    const vo2max = cooperVO2max(distance12);
    const sv = estimatedStrokeVolume(vo2max, weightKg, hrmax);
    const calPerMin = vo2CaloriesPerMin(vo2max, weightKg);
    const cal30 = calories30MinAt50Pct(vo2max, weightKg);

    hrResultEl.innerHTML = `
      <div class="subgrid">
        <div class="mini-card"><div class="mini-label">최대심박수 (HRmax)</div><div class="mini-value">${fmt(hrmax, 0)} bpm</div></div>
        <div class="mini-card"><div class="mini-label">여유심박수 (HRR)</div><div class="mini-value">${fmt(hrrVal, 0)} bpm</div></div>
        <div class="mini-card"><div class="mini-label">목표심박수 (카보넨)</div><div class="mini-value">${fmt(targetHR, 0)} bpm</div></div>
        <div class="mini-card"><div class="mini-label">최대산소섭취량 (VO2max)</div><div class="mini-value">${fmt(vo2max, 2)} mL/kg/min</div></div>
        <div class="mini-card"><div class="mini-label">1회박출량 (추정 SV)</div><div class="mini-value">${fmt(sv, 1)} mL/beat</div></div>
        <div class="mini-card"><div class="mini-label">VO2max 기반 칼로리(1분)</div><div class="mini-value">${fmt(calPerMin, 2)} kcal/min</div></div>
        <div class="mini-card wide"><div class="mini-label">30분 · 50%VO2max 운동 시 칼로리</div><div class="mini-value">${fmt(cal30, 0)} kcal</div></div>
      </div>`;
  });
}

// ---------- 회원상담 자동계산 (BMI·BMR·TDEE·목표체중) ----------
function initMember() {
  const form = document.getElementById("form-member");
  const resultEl = document.getElementById("result-member");

  form.addEventListener("input", () => {
    const age = num(document.getElementById("mem-age"));
    const sex = document.getElementById("mem-sex").value;
    const heightCm = num(document.getElementById("mem-height"));
    const weightKg = num(document.getElementById("mem-weight"));
    const waistCm = num(document.getElementById("mem-waist"));
    const hipCm = num(document.getElementById("mem-hip"));
    const bodyFatPct = num(document.getElementById("mem-bodyfat"));
    const lbmInput = num(document.getElementById("mem-lbm"));
    const pal = num(document.getElementById("mem-pal"));
    const goalBodyFatPct = num(document.getElementById("mem-goal-bodyfat"));
    const intakeKcal = num(document.getElementById("mem-intake"));

    if (
      ![age, heightCm, weightKg, waistCm, hipCm, bodyFatPct, pal, goalBodyFatPct, intakeKcal].every(
        Number.isFinite
      )
    ) {
      resultEl.innerHTML = "";
      return;
    }

    const bmi = calcBMI(weightKg, heightCm);
    const whr = calcWHR(waistCm, hipCm);
    const bmr = calcBMR(sex, weightKg, heightCm, age);
    const activityBurnVal = activityBurn(bmr, pal);
    const tefVal = calcTEF(intakeKcal);
    const tdeeVal = calcTDEE(bmr, activityBurnVal, tefVal);
    const balance = energyBalance(intakeKcal, tdeeVal);
    const lbm = resolveLBM(weightKg, bodyFatPct, lbmInput);
    const goalWeightKg = goalWeight(lbm, goalBodyFatPct);
    const kcalToGoal = caloriesToGoal(weightKg, goalWeightKg);
    const days = daysToGoal(kcalToGoal);
    const weeks = weeksToGoal(kcalToGoal);

    resultEl.innerHTML = `
      <div class="subgrid">
        <div class="mini-card"><div class="mini-label">BMI</div><div class="mini-value">${fmt(bmi, 1)}</div></div>
        <div class="mini-card"><div class="mini-label">WHR (허리/힙 비율)</div><div class="mini-value">${fmt(whr, 2)}</div></div>
        <div class="mini-card"><div class="mini-label">기초대사량 (BMR)</div><div class="mini-value">${fmt(bmr, 0)} kcal/일</div></div>
        <div class="mini-card"><div class="mini-label">활동소모대사량</div><div class="mini-value">${fmt(activityBurnVal, 0)} kcal/일</div></div>
        <div class="mini-card"><div class="mini-label">소화대사량 (TEF)</div><div class="mini-value">${fmt(tefVal, 0)} kcal/일</div></div>
        <div class="mini-card"><div class="mini-label">총소모 (TDEE)</div><div class="mini-value">${fmt(tdeeVal, 0)} kcal/일</div></div>
        <div class="mini-card wide"><div class="mini-label">에너지 비교 (섭취-소모)</div><div class="mini-value">${balance >= 0 ? "+" : ""}${fmt(balance, 0)} kcal/일 <span class="unit">${Number.isFinite(balance) ? (balance >= 0 ? "· 증가 방향" : "· 감량 방향") : ""}</span></div></div>
        <div class="mini-card"><div class="mini-label">목표체중</div><div class="mini-value">${fmt(goalWeightKg, 1)} kg</div></div>
        <div class="mini-card"><div class="mini-label">목표 도달 필요 소모량</div><div class="mini-value">${fmt(kcalToGoal, 0)} kcal</div></div>
        <div class="mini-card"><div class="mini-label">도달기간 (일 500kcal 기준)</div><div class="mini-value">${fmt(weeks, 1)} 주 (${fmt(days, 0)}일)</div></div>
      </div>`;
  });
}

// ---------- 1RM 계산기 ----------
function init1RM() {
  const form = document.getElementById("form-1rm");
  const warnEl = document.getElementById("warn-1rm");
  const resultEl = document.getElementById("result-1rm");

  const methodLabels = {
    lombardi: "Lombardi",
    oconner: "O'Conner",
    epley: "Epley",
    brzycki: "Brzycki",
    mayhew: "Mayhew(벤치)",
    avgEB: "평균(Epley+Brzycki)",
    avg5: "평균(5종)",
  };

  form.addEventListener("input", () => {
    const weight = num(document.getElementById("rm-weight"));
    const reps = num(document.getElementById("rm-reps"));
    const method = document.getElementById("rm-method").value;

    warnEl.classList.add("hidden");
    if (Number.isFinite(reps)) {
      if (reps > 10) {
        warnEl.textContent = "⚠ 반복 횟수는 10회 이하를 권장합니다 (정확도 저하 가능).";
        warnEl.classList.remove("hidden");
      } else if (method === "mayhew" && (reps < 2 || reps > 10)) {
        warnEl.textContent = "⚠ Mayhew 공식은 2~10회 구간에서 권장됩니다.";
        warnEl.classList.remove("hidden");
      }
    }

    if (![weight, reps].every(Number.isFinite) || weight <= 0 || reps <= 0) {
      resultEl.innerHTML = "";
      return;
    }

    const all = calcAll1RM(weight, reps);
    const selected = pickSelected1RM(all, method);
    const pcts = trainingPercents(selected);

    resultEl.innerHTML = `
      <div class="result-card wide">
        <div class="result-label">선택된 1RM (${methodLabels[method]})</div>
        <div class="result-value">${fmt(selected, 1)}<span class="unit">kg</span></div>
      </div>
      <div class="subgrid">
        ${Object.entries(methodLabels)
          .map(
            ([key, label]) => `
          <div class="mini-card">
            <div class="mini-label">${label}</div>
            <div class="mini-value">${fmt(all[key], 1)} kg</div>
          </div>`
          )
          .join("")}
      </div>
      <div class="result-label" style="margin-top:20px;">%1RM 훈련중량</div>
      <div class="subgrid">
        ${pcts
          .map(
            (p) => `
          <div class="mini-card">
            <div class="mini-label">${p.pct}%</div>
            <div class="mini-value">${fmt(p.weight, 1)} kg</div>
          </div>`
          )
          .join("")}
      </div>`;
  });
}

// ---------- 온보딩 ----------
function initOnboarding() {
  const modal = document.getElementById("onboarding-modal");
  const closeBtn = document.getElementById("onboarding-close");
  const KEY = "fitcheck_onboarded";

  if (!localStorage.getItem(KEY)) {
    modal.classList.remove("hidden");
  }
  closeBtn.addEventListener("click", () => {
    modal.classList.add("hidden");
    localStorage.setItem(KEY, "1");
  });
}
