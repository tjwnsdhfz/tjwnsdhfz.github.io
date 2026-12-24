(() => {
  'use strict';
  const assumptions = {
    roof_area_m2: 45000,
    pedestrian_paving_m2: 35000,
    roof_coefficient: 0.9,
    paving_coefficient: 0.65,
    treatment_yield: 0.9,
    capacity_m3: 6000,
    reserve_m3: 500,
    daily_other_m3: 5,
    stages_days_litres_per_person: [[20, 32.5], [25, 27.5], [25, 22.5], [25, 15], [5, 10]]
  };
  const initial = {rain: 100, people: 2000};
  const a = assumptions;
  // 정수 mm와 정수 인원에서는 모든 부피가 0.5 L 단위로 표현된다.
  const units = 2000;
  function calculate(rain, people) {
    if (!Number.isInteger(rain) || rain < 40 || rain > 160 ||
        !Number.isInteger(people) || people < 1000 || people > 3000) {
      throw new RangeError('강수량 40~160 mm, 인원 1,000~3,000명의 정수를 입력하세요.');
    }
    const roof = rain * a.roof_area_m2 * a.roof_coefficient / 1000;
    const paving = rain * a.pedestrian_paving_m2 * a.paving_coefficient / 1000;
    const treated = Math.round((roof + paving) * a.treatment_yield * units);
    let stock = Math.min(a.capacity_m3 * units, treated);
    const start = stock / units;
    const days = [{day: 0, litres: 0, demand: 0, supplied: 0, stored: start, shortage: 0, missing: 0}];
    let firstBelow = null, firstShortage = null, missing = 0;
    const boundaries = [];
    for (const [duration, litres] of a.stages_days_litres_per_person) {
      const demand = people * litres * (units / 1000) + a.daily_other_m3 * units;
      for (let i = 0; i < duration; i++) {
        const day = days.length;
        const supplied = Math.min(stock, demand);
        const shortage = demand - supplied;
        stock -= supplied;
        missing += shortage;
        if (stock < a.reserve_m3 * units && firstBelow === null) firstBelow = day;
        if (shortage > 0 && firstShortage === null) firstShortage = day;
        days.push({day, litres, demand: demand / units, supplied: supplied / units,
          stored: stock / units, shortage: shortage / units, missing: missing / units});
      }
      boundaries.push(days.length - 1);
    }
    return {rain, people, roof, paving, collected: treated / units,
      loss: ((roof + paving) * units - treated) / units, start,
      overflow: (treated - start * units) / units, days, boundaries,
      firstBelow, firstShortage, kept: firstBelow === null ? days.length - 1 : firstBelow - 1,
      end: stock / units, missing: missing / units};
  }
  globalThis.WaterBattery = {assumptions, initial, calculate};
})();
