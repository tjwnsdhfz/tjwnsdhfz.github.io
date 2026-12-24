(() => {
  'use strict';
  const { width, height, groups, dimension, all, experiment } = globalThis.LineLock;
  const byId = id => document.getElementById(id);
  const shifts = Array.from(document.querySelectorAll('input[name="shift"]'));
  const format = value => value.toLocaleString('ko-KR') + ' px';
  const names = ['변화 없음', '복원된 선', '누락 선 훼손', '밀려 남은 잉크', '의도한 채색'];
  const dx = 9, dy = 4, cols = dx * 2 + 1, rows = dy * 2 + 1;
  let x, y, result;

  const checks = groups.map(({name, point}) => {
    const label = document.createElement('label');
    const box = document.createElement('input');
    box.type = 'checkbox';
    label.append(box, name);
    byId('layers').append(label);
    box.addEventListener('change', () => { [x, y] = point; calculate(); });
    return box;
  });

  function move(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    x = Math.max(0, Math.min(width - 1, Math.floor((event.clientX - rect.left) * width / rect.width)));
    y = Math.max(0, Math.min(height - 1, Math.floor((event.clientY - rect.top) * height / rect.height)));
    zoom();
  }
  function navigate(event) {
    const step = event.shiftKey ? 10 : 1;
    switch (event.key) {
      case 'ArrowUp': y = Math.max(0, y - step); break;
      case 'ArrowDown': y = Math.min(height - 1, y + step); break;
      case 'ArrowLeft': x = Math.max(0, x - step); break;
      case 'ArrowRight': x = Math.min(width - 1, x + step); break;
      case 'Home': [x, y] = groups[dimension].point; break;
      default: return;
    }
    event.preventDefault();
    zoom();
  }
  const views = [
    ['source', '원본', '기준 선'],
    ['treatment', '처리본', '채색·밀림'],
    ['output', '복원본', '마스크 적용'],
    ['map', '차이 지도', '원본 선 기준']
  ].map(([key, title, note]) => {
    const figure = document.createElement('figure');
    figure.innerHTML = `<figcaption>${title}<span>${note}</span></figcaption>
      <div class="frame"><canvas class="plan" width="${width}" height="${height}" tabindex="0"
        aria-label="${title} 확대 위치 선택, 방향키로 이동" aria-describedby="location pixel"></canvas>
        <div class="cursor"></div></div>
      <div class="lens"><canvas width="${cols*12}" height="${rows*12}" aria-hidden="true"></canvas></div>
      <p class="readout"></p>`;
    byId('plans').append(figure);
    const [canvas, lens] = figure.querySelectorAll('canvas');
    canvas.addEventListener('click', move);
    canvas.addEventListener('keydown', navigate);
    return { key, canvas, lens, cursor: figure.querySelector('.cursor'), text: figure.querySelector('p') };
  });

  function draw({key, canvas}) {
    const context = canvas.getContext('2d');
    context.clearRect(0, 0, width, height);
    if (!result[key]) return;
    const image = context.createImageData(width, height);
    const {data} = result[key];
    for (let i = 0; i < width * height; i++) {
      const j = 3*i;
      image.data.set([data[j], data[j+1], data[j+2], 255], i*4);
    }
    context.putImageData(image, 0, 0);
  }

  function zoom() {
    const i = y * width + x;
    byId('location').textContent = `확대 19 × 9 px　X ${x} · Y ${y}`;
    for (const {key, canvas, lens, cursor, text} of views) {
      const context = lens.getContext('2d');
      context.fillStyle = '#e4e9e9';
      context.fillRect(0, 0, lens.width, lens.height);
      cursor.hidden = !result[key];
      if (!result[key]) { text.textContent = '계산 중지'; continue; }
      const left = Math.max(0, x-dx), top = Math.max(0, y-dy);
      cursor.style.left = left / width * 100 + '%';
      cursor.style.top = top / height * 100 + '%';
      cursor.style.width = (Math.min(width, x+dx+1) - left) / width * 100 + '%';
      cursor.style.height = (Math.min(height, y+dy+1) - top) / height * 100 + '%';
      context.imageSmoothingEnabled = false;
      context.drawImage(canvas, x-dx, y-dy, cols, rows, 0, 0, lens.width, lens.height);
      context.fillStyle = 'rgba(24,46,51,0.14)';
      for (let u = 0; u < lens.width; u += 12) context.fillRect(u, 0, 1, lens.height);
      for (let v = 0; v < lens.height; v += 12) context.fillRect(0, v, lens.width, 1);
      text.textContent = key === 'map' ? names[result.classes[i]] :
        'RGB ' + result[key].data.slice(i*3, i*3+3).join(' · ');
    }
    const layers = groups.filter((_, j) => result.lines[i] & (1 << j)).map(g => g.name);
    const scope = result.mask ? (result.mask.data[i] ? '보호 255' : '보호 밖 0') : '마스크 오류';
    byId('pixel').textContent = `중앙 픽셀　${layers.join(' + ') || '배경'} · ${scope}` +
      (result.map ? ' · ' + names[result.classes[i]] : '');
  }

  function calculate() {
    const shift = Number(shifts.find(radio => radio.checked).value);
    const selection = checks.reduce((bits, box, j) => bits | (box.checked ? 1 << j : 0), 0);
    let message;
    if (selection) {
      result = experiment(shift, selection);
      const {damaged, restored, spill} = result.stats;
      const missing = groups.filter((_, j) => !checks[j].checked).map(g => g.name);
      if (missing.length) {
        message = `${missing.join('·')} 제외 — ` + (damaged ?
          `마스크 검사를 통과해도 원래 선 ${format(damaged)}이 훼손됐습니다.` :
          '빠진 선의 RGB가 지금은 같지만 마스크로 보호되지 않습니다.');
      } else {
        message = `원래 선 ${format(restored)} 복원 · 모든 원본 선의 RGB가 같습니다.`;
      }
      if (spill) message += ` 마스크 밖에 밀린 잉크 ${format(spill)}이 남았습니다.`;
    } else {
      // Only display inputs when the mask is invalid. Never show an old result.
      const { source, treatment, lines } = experiment(shift, all);
      result = { source, treatment, lines };
      message = '보호 픽셀이 없습니다. 한 종류 이상 선택하면 복원과 검사를 다시 시작합니다.';
    }
    const s = result.stats;
    byId('verdict').textContent = s ? (s.pass ? '통과' : '실패') : '오류';
    byId('verdict').classList.toggle('bad', !s?.pass);
    byId('count').textContent = format(s?.protectedCount ?? 0);
    byId('diff').textContent = s ? format(s.difference) : '—';
    byId('loss').textContent = s ? format(s.damaged) : '—';
    byId('loss').classList.toggle('bad', !!s?.damaged);
    byId('message').textContent = message;
    byId('message').classList.toggle('bad', selection !== all);
    for (const key of ['restored','damaged','fill','spill'])
      byId(key).textContent = s ? format(s[key]) : '—';
    views.forEach(draw);
    zoom();
  }
  function preset(omit) {
    shifts.forEach(radio => { radio.checked = radio.value === '2'; });
    checks.forEach((box, j) => { box.checked = !omit || j !== dimension; });
    [x, y] = groups[dimension].point;
    calculate();
  }
  shifts.forEach(radio => radio.addEventListener('change', calculate));
  byId('omit').addEventListener('click', () => preset(true));
  byId('reset').addEventListener('click', () => preset(false));
  preset(false);
})();
