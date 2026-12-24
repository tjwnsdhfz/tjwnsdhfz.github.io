// 브라우저와 README 미리보기가 같은 좌표를 사용한다.
(() => {
  'use strict';
  const ink = '#183039', blue = '#174bce', amber = '#a24d04', muted = '#4b6268';
  const fixed = x => x.toFixed(1);
  function plot(row, width) {
    const { record, day, model, actual, ai, base } = row;
    const compact = width < 510;
    const height = compact ? 267 : 345;
    const left = 39, right = width - (compact ? 85 : 112);
    const top = 36, bottom = height - 30;
    const end = record.daily.length;
    const step = Math.ceil(Math.max(actual, ai.end, base.end) / 100) * 25;
    const x = d => +(left + d / end * (right - left)).toFixed(2);
    const y = k => +(bottom - k / (step * 4) * (bottom - top)).toFixed(2);
    const cutoff = x(day);
    const point = (d, k) => x(d) + ',' + y(k);
    const points = [point(0, 0)];
    let running = 0;
    record.daily.forEach((v, i) => points.push(point(i + 1, running += v)));
    const forecasts = [
      { name: '실측', value: actual, color: ink },
      { name: 'AI', value: ai.end, color: blue },
      { name: '단순', value: base.end, color: amber }
    ].sort((a, b) => b.value - a.value);
    let previous = 6;
    for (const item of forecasts) {
      item.label = Math.max(y(item.value), previous + (compact ? 19 : 23));
      previous = item.label;
    }
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${record.month} ${day}일까지 ${fixed(model.used)} kWh. 월말 실측 ${fixed(actual)}, AI ${fixed(ai.end)}, 단순 ${fixed(base.end)} kWh" fill="${ink}" font-size="${compact ? 12 : 14}">
<rect x="${cutoff}" y="${top}" width="${right - cutoff}" height="${bottom - top}" fill="#eaf0fd"/>`;
    for (let i = 0; i <= 4; i++) {
      const k = step * i;
      svg += `<path d="M${left} ${y(k)}H${right}" stroke="#cdd8da"/>
<text x="${left - 7}" y="${y(k) + 4}" text-anchor="end" fill="${muted}">${k}</text>`;
    }
    for (const d of (compact ? [0, 7, 14, 21, end] : [0, 5, 10, 15, 20, 25, end])) {
      svg += `<text x="${x(d)}" y="${bottom + 21}" text-anchor="middle" fill="${muted}">${d}일</text>`;
    }
    svg += `<path d="M${cutoff} 26V${bottom}" stroke="${muted}" stroke-dasharray="3 4"/>
<text x="${cutoff}" y="18" text-anchor="middle" font-weight="700">${day}일 기준</text>
<g fill="none" stroke-linejoin="round">
<polyline points="${points.slice(0, day + 1).join(' ')}" stroke="${ink}" stroke-width="3.5"/>
<polyline points="${points.slice(day).join(' ')}" stroke="${ink}" stroke-width="1.8"/>
${points.slice(day + 1).map(p => {
      const [cx, cy] = p.split(',');
      return `<circle cx="${cx}" cy="${cy}" r="2.3" stroke="${ink}" stroke-width="1.5" fill="white"/>`;
    }).join('')}
<path d="M${points[day]} L${point(end, ai.end)}" stroke="${blue}" stroke-width="3"/>
<path d="M${points[day]} L${point(end, base.end)}" stroke="${amber}" stroke-width="2.5" stroke-dasharray="6 4"/>
</g>
<circle cx="${cutoff}" cy="${y(model.used)}" r="5" fill="${ink}" stroke="white" stroke-width="2"/>`;
    for (const { name, value, color, label } of forecasts) {
      svg += `<path d="M${point(end, value)} l3 0 L${right + 11} ${label}" fill="none" stroke="${color}"/>
<text x="${right + 14}" y="${label + 4}" font-weight="700" fill="${color}">${name} ${fixed(value)}</text>`;
    }
    return svg + '</svg>';
  }
  globalThis.HilluPlot = plot;
})();
