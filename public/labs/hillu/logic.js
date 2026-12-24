/* src/predict.js의 요금 및 예측 계산. JSON 모듈 없이 file://에서 실행합니다. */
((db) => {
  'use strict';
  const cases = db.cases;
  const sum = (a) => a.reduce((x, y) => x + y, 0),
    avg = (a) => sum(a) / a.length;
  const days = (m) => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5), 0)).getUTCDate();
  function bill(kwh, m) {
    let k = Math.round(kwh),
      summer = m === 7 || m === 8;
    let caps = summer ? [300, 450] : [200, 400],
      rates = [1050, 1740, 2423];
    if (summer || [1, 2, 12].includes(m)) {
      caps.push(1000);
      rates.push(6013);
    }
    let tier = caps.filter((x) => k > x).length;
    let basic = [730, 1260, 6060, 6060][tier];
    let usage = Math.floor(
      sum(rates.map((r, i) => r * Math.max(0, Math.min(k, caps[i] ?? Infinity) - (caps[i - 1] || 0)))) /
        10,
    );
    let base = usage + basic + k * 14,
      vat = Math.round(base / 10),
      fund = Math.floor((base * 27) / 10000) * 10;
    return {
      k,
      tier,
      cap: caps[tier],
      basic,
      usage,
      vat,
      fund,
      total: Math.floor((base + vat + fund) / 10) * 10,
    };
  }
  function evaluate(t, x) {
    while (typeof t !== 'number') t = t[x[t[0]] <= t[1] ? 2 : 3];
    return t;
  }
  function forecast(record, n) {
    const a = record.daily.slice(0, n),
      m = +record.month.slice(5),
      k = days(record.month) - n;
    if (a.length !== n || n < 7 || k < 0 || a.some((v) => !Number.isFinite(v) || v < 0))
      throw Error('연속 7일 이상의 일별 사용량이 필요합니다.');
    const mean = avg(a),
      wd = (new Date(record.month + '-01T00:00:00Z').getUTCDay() + 6 + n) % 7;
    const x = [
      n,
      k,
      m,
      wd,
      mean,
      Math.sqrt(avg(a.map((v) => (v - mean) ** 2))),
      Math.min(...a),
      Math.max(...a),
      ...a.slice(-7),
      avg(a.slice(-3)),
      avg(a.slice(-7)),
      a.at(-1) - a.at(-2),
      avg(a.slice(-3)) - avg(a.slice(0, 3)),
    ].map((v) => Math.round(v * 1e5) / 1e5);
    let ratio = k ? sum(db.trees.map((t) => evaluate(t, x))) : 0;
    let used = sum(a),
      daily = Math.max(0, mean * (1 + ratio)),
      end = used + k * daily;
    let cur = bill(used, m),
      pred = bill(end, m),
      exceed = pred.tier > cur.tier;
    let crossing = exceed ? Math.min(k, Math.max(1, Math.ceil((cur.cap + 0.5 - used) / daily))) : null;
    return { used, end, cur, pred, k, m, daily, ratio, crossing, exceed };
  }

  const sources = ['KR', 'FR', 'HOUSE'];
  const status = (ai, simple) => ai < simple ? '개선' : ai > simple ? '악화' : '동일';
  const lastDay = record => days(record.month) - 1;

  function compare(record, day) {
    if (!Number.isInteger(day) || day < 7 || day > lastDay(record))
      throw RangeError('기준일은 7일부터 월말 전날까지입니다.');
    const model = forecast(record, day);
    const actual = sum(record.daily);
    const total = bill(actual, model.m).total;
    const simple = model.used / day * days(record.month);
    function errors(end, cost) {
      return { end, cost, kwhError: Math.abs(end - actual), error: Math.abs(cost - total) };
    }
    const ai = errors(model.end, model.pred.total);
    const base = errors(simple, bill(simple, model.m).total);
    return { record, day, model, actual, total, ai, base, status: status(ai.error, base.error) };
  }

  function report(day) {
    if (!Number.isInteger(day) || day < 7 || day > 30) throw RangeError('기준일 범위 오류');
    // 짧은 달도 비교에 남기되 실제 적용한 날짜를 각 행에 돌려준다.
    const rows = cases.map(record => compare(record, Math.min(day, lastDay(record))));
    const groups = sources.map(source => {
      const subset = rows.filter(row => row.record.source === source);
      const ai = avg(subset.map(row => row.ai.error));
      const base = avg(subset.map(row => row.base.error));
      return { source, count: subset.length, ai, base, status: status(ai, base) };
    });
    return { rows, groups };
  }

  globalThis.Hillu = { cases, sources, days, bill, forecast, compare, report, lastDay };
})(globalThis.HilluData);
