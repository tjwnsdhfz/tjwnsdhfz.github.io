// Forecasting engine reproduced from HILLU. Data & licensing in public/hillu/README.md
import db from "./forecast.json";
export const Energy=(()=>{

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
function parseCSV(text) {
  const lines = text
    .replace(/^\uFEFF/, '')
    .trim()
    .split(/\r?\n/);
  if (!/^date\s*,\s*kwh$/i.test(lines.shift())) throw Error('첫 줄은 date,kwh 형식이어야 합니다.');
  let month = '',
    daily = [];
  for (let row of lines) {
    let found = /^(\d{4}-(?:0[1-9]|1[0-2]))-(\d\d)\s*,\s*(\d+(?:\.\d+)?)$/.exec(row.trim());
    if (!found || +found[1].slice(0, 4) < 1900 || +found[3] > 10000)
      throw Error('날짜 또는 사용량 오류 · ' + (daily.length + 2) + '행');
    month ||= found[1];
    if (month !== found[1] || +found[2] !== daily.length + 1 || +found[2] > days(month))
      throw Error('한 달의 1일부터 하루 한 줄씩 누락·중복 없이 정렬해 주세요.');
    daily.push(+found[3]);
  }
  if (daily.length < 7 || !sum(daily)) throw Error('유효한 사용량이 포함된 7일 이상을 입력하세요.');
  return { month, daily, source: 'CSV' };
}

return {cases,forecast,bill};})();