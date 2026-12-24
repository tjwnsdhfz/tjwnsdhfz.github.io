(() => {
  "use strict";
  const { skus, sampleAmount, calculateReward, distanceSeries, compare } = GreenMiles;
  const $ = selector => document.querySelector(selector);
  const names = ["변경 전", "변경 후"];
  const colors = ["before", "after"];
  const num = n => n.toLocaleString("ko-KR", { maximumFractionDigits: 10 });
  const kg = n => n.toFixed(3) + "kg";
  const pct = n => Math.round(n * 100) + "%";
  const times = n => "×" + n.toFixed(2);
  const points = "rewardPoints";
  const carbon = "estimatedCarbonContributionKg";
  const labels = { amount: "구매액", distance: "거리", cert: "저탄소 인증" };

  // 단계 번호는 결과에서 중간값으로 거슬러 갈 때도 동일하다.
  const rules = [
    ["basePoints", "기본 포인트", "21", ["amount"], n => num(n) + "P",
      "구매액의 1%에서 소수점 아래를 버립니다.",
      r => num(r.amountKrw) + "원 × 0.01 → 내림"],
    ["localMultiplier", "지역 배수", "22", ["distance"], times,
      "claim/page.tsx 17행에서 50km 이하는 지역 식품으로 봅니다. 지역이면 1.4배, 그 밖에는 1배입니다.",
      r => num(r.distanceKm) + "km → " + (r.localFood ? "지역 식품" : "지역 외")],
    ["certificationMultiplier", "인증 배수", "23", ["cert"], times,
      "저탄소 인증이 있으면 1.35배, 없으면 1배입니다.",
      r => "저탄소 인증 " + (r.lowCarbonCertified ? "있음" : "없음")],
    ["distanceMultiplier", "거리 배수", "24", ["distance"], times,
      "50km 이하는 1.25배, 50km 초과 200km 이하는 1배, 200km 초과는 0.7배입니다.",
      r => num(r.distanceKm) + "km → " + (r.localFood ? "50 이하" : r.distanceMultiplier === 1 ? "50 초과 200 이하" : "200 초과")],
    ["multiplier", "최종 배수", "25", ["distance", "cert"], times,
      "② 지역 × ③ 인증 × ④ 거리의 곱을 소수 둘째 자리까지 반올림합니다.",
      r => [r.localMultiplier, r.certificationMultiplier, r.distanceMultiplier].join(" × ") + " → 반올림"],
    [points, "GreenMiles 리워드 포인트", "26", ["amount", "distance", "cert"], n => num(n) + "P",
      "① 기본 포인트 × ⑤ 최종 배수를 정수로 반올림합니다. 구매액이 양수이면 최소 1P, 0원이면 0P입니다.",
      r => !r.amountKrw ? "0원 적용" : num(r.basePoints) + "P × " + r.multiplier.toFixed(2) + (r.basePoints ? " → 반올림" : " → 최소값")],
    ["baselineKg", "거리 환산값", "27", ["distance"], n => num(n) + "kg",
      "거리(km)에 코드의 고정 계수 0.00018을 곱합니다. 이 단계에는 인증이나 구매액을 쓰지 않습니다.",
      r => num(r.distanceKm) + "km × 0.00018"],
    ["reductionRatio", "감축 비율 합", "28–29, 34", ["distance", "cert"], pct,
      "50km 이하는 42%, 50km 초과는 8%입니다. 저탄소 인증이 있으면 여기에 28%p를 더합니다.",
      r => "지역 조건 " + pct(r.localReductionRatio) + " + 인증 " + pct(r.certificationReductionRatio)],
    [carbon, "예상 탄소 기여도", "33–36", ["amount", "distance", "cert"], kg,
      "⑦ 거리 환산값 × ⑧ 감축 비율 합을 소수 셋째 자리까지 반올림합니다. 0원이면 0kg이며 양수인 구매액의 크기는 영향을 주지 않습니다.",
      r => !r.amountKrw ? "0원 적용" : num(r.baselineKg) + "kg × " + pct(r.reductionRatio) + " → 반올림"],
  ].map(([key, title, lines, inputs, format, formula, explain], i) =>
    ({ key, title, lines, inputs, format, formula, explain, no: "①②③④⑤⑥⑦⑧⑨"[i] }));

  let selected = points;
  let side = 1;
  const tickets = names.map((name, i) => {
    const el = $("#ticket").content.firstElementChild.cloneNode(true);
    el.classList.add(colors[i]);
    el.querySelector(".label b").textContent = name;
    const select = el.querySelector("select");
    select.setAttribute("aria-label", name + " 품목");
    for (const sku of skus) select.add(new Option(sku.name, sku.id));
    const [amount, distance, cert] = el.querySelectorAll("input");
    for (const field of el.querySelectorAll("label")) {
      field.querySelector("input").setAttribute("aria-label", name + " " + labels[field.dataset.input] +
        (field.dataset.input === "cert" ? "" : field.dataset.input === "amount" ? " (원)" : " (km)"));
    }
    function loadSku() {
      const sku = skus[select.selectedIndex];
      distance.value = sku.distanceKm;
      cert.checked = sku.lowCarbonCertified;
    }
    select.onchange = () => { loadSku(); side = i; render(); };
    el.querySelector(".fields").oninput = () => { side = i; render(); };
    $("#inputs").append(el);
    return { el, select, amount, distance, cert, loadSku };
  });

  for (const rule of rules) {
    const row = document.createElement("div");
    row.className = "pair row";
    row.id = rule.key;
    const total = rule.key === points || rule.key === carbon;
    rule.buttons = names.map((name, i) => {
      const button = document.createElement("button");
      button.className = colors[i];
      button.setAttribute("aria-controls", "trace");
      button.innerHTML = '<span>' + rule.no + ' ' + rule.title + '</span><i></i><strong></strong>';
      button.onclick = () => {
        selected = rule.key;
        side = i;
        render();
        const trace = $("#trace");
        if (trace.getBoundingClientRect().bottom > innerHeight || button.getBoundingClientRect().top < 0) {
          trace.scrollIntoView({ block: "center" });
        }
      };
      row.append(button);
      return button;
    });
    $(total ? "#totals" : "#steps").append(row);
  }

  function read({ el, select, amount, distance, cert }) {
    const sku = skus[select.selectedIndex];
    const amountKrw = amount.valueAsNumber;
    const distanceKm = distance.valueAsNumber;
    const lowCarbonCertified = cert.checked;
    const same = distanceKm === sku.distanceKm && cert.checked === sku.lowCarbonCertified;
    el.querySelector("label b").textContent = cert.checked ? "있음" : "없음";
    const state = el.querySelector(".state");
    const error = el.querySelector(".error");
    try {
      const result = calculateReward({ amountKrw, distanceKm, lowCarbonCertified });
      state.textContent = (same ? "품목 기본 조건" : "조건 변경") + " · " + (result.localFood ? "지역 식품" : "지역 외");
      error.textContent = "";
      return result;
    } catch (e) {
      if (!(e instanceof RangeError)) throw e;
      state.textContent = "입력 확인";
      error.textContent = e.message;
      return null;
    }
  }

  function traceRule(rule, results) {
    const trace = $("#trace");
    const anchor = rule.key === points || rule.key === carbon ? $("#totals") : $("#" + rule.key);
    if (anchor.nextElementSibling !== trace) anchor.after(trace);
    const equations = results.map((r, i) => '<div class="' + colors[i] + '">' +
      '<b>' + names[i] + '</b> ' + (r ? rule.explain(r) + ' → <strong>' + rule.format(r[rule.key]) + '</strong>' : "입력 확인") + '</div>');
    trace.innerHTML = '<b>' + names[side] + ' ' + rule.no + ' ' + rule.title + '</b> · <mark>calculate.ts ' + rule.lines + '행</mark>' +
      '<p>' + rule.formula + '</p><div class="pair equations">' + equations.join("") +
      '</div><small>사용한 입력 · ' + rule.inputs.map(key => labels[key]).join(" / ") + '</small>';
    tickets.forEach(({ el }) => {
      for (const label of el.querySelectorAll("label")) {
        label.classList.toggle("used", rule.inputs.includes(label.dataset.input));
      }
    });
  }

  function drawChart(results) {
    const series = distanceSeries(...results);
    const maxima = [points, carbon].map(key => Math.max(...series.flatMap(row => row.results.map(r => r[key]))));
    const rows = series.map(({ distanceKm, results: samples }) => {
      const bars = samples.map((r, i) => {
        const current = distanceKm === results[i].distanceKm;
        const values = [points, carbon].map((key, j) => {
          const width = maxima[j] ? r[key] / maxima[j] * 100 : 0;
          return '<span><i style="width:' + width + '%"></i><b>' +
            (j ? kg(r[key]) : num(r[key]) + 'P') + '</b></span>';
        });
        return '<div class="bars ' + colors[i] + (current ? ' current' : '') + '">' +
          '<b>' + (i ? "■ 후" : "● 전") + (current ? " ✓" : "") + '</b>' + values.join("") + '</div>';
      });
      return '<div class="sample"><b>' + num(distanceKm) + '</b><div>' + bars.join("") + '</div></div>';
    });
    $("#chart").innerHTML = '<div class="axis"><b>거리 (km)</b><span>포인트 (P)</span><span>예상 탄소 기여도 (kg)</span></div>' + rows.join("");
  }

  function render() {
    const results = tickets.map(read);
    const [a, b] = results;
    for (const rule of rules) {
      rule.buttons.forEach((button, i) => {
        const r = results[i];
        const value = r ? rule.format(r[rule.key]) : "—";
        button.querySelector("strong").textContent = value;
        button.setAttribute("aria-label", names[i] + " " + rule.title + " " + value);
        button.setAttribute("aria-pressed", selected === rule.key && side === i);
        button.classList.toggle("related", selected === rule.key);
      });
    }
    traceRule(rules.find(rule => rule.key === selected), results);
    if (!a || !b) {
      $("#delta").textContent = "입력값을 확인하면 비교를 다시 표시합니다.";
      $("#chart").textContent = "입력 대기 중";
      return;
    }
    const { points: dp, carbonKg: dc, reversed, longerHasMore } = compare(a, b);
    const change = (d, value) => !d ? "변화 없음" : value + (d > 0 ? " 증가" : " 감소");
    $("#delta").textContent = "포인트 " + change(dp, num(Math.abs(dp)) + "P") +
      " · 예상 탄소 기여도 " + change(dc, kg(Math.abs(dc))) +
      (reversed ? longerHasMore ? " · 더 먼 쪽의 탄소 수치가 큽니다." : " · 두 지표의 순서가 반대입니다." : "");
    drawChart(results);
  }

  function reset() {
    tickets.forEach((ticket, i) => {
      ticket.select.value = i ? "sku-001" : "sku-004";
      ticket.amount.value = sampleAmount;
      ticket.loadSku();
    });
    side = 1;
    selected = points;
    render();
  }
  $("#reset").onclick = reset;
  reset();
})();
