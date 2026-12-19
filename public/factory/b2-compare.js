/* B2 film, original and clash snapshots. Amounts in KRW million. */
(() => {
  const options = [
    ['original','촬영 전 원안 유지',334.55378,54],
    ['tight+lift','필요 폭 중심 확폭 + 덕트 최소 인상',330.18678,59],
    ['tight+prefab','필요 폭 중심 확폭 + 행거 선제작 인상',336.58878,57],
    ['kit+lift','규격형 문틀 선제작 + 덕트 최소 인상',336.47878,58],
    ['kit+prefab','규격형 문틀 선제작 + 행거 선제작 인상',342.88078,56],
    ['reserve+lift','장래 반입 여유 확보 + 덕트 최소 인상',342.66078,62],
    ['reserve+prefab','장래 반입 여유 확보 + 행거 선제작 인상',349.06278,60]
  ];
  const id = key => document.getElementById(key);
  const controls = ['allow','limit','stop'].map(id);
  const presets = [...document.querySelectorAll('#decision button[data-opt]')];
  const margin = 18000 * .72 * 11000 / 1e6;
  function evaluate([key, title, cost, days], allow, limit, stop) {
    const down = days * stop / 100;
    const lost = 3 * margin * down / 365;
    const annual = 2 * (margin - 30);
    let npv = -cost - 2 * 165;
    for (let year = 1; year <= 5; year++) {
      const net = year === 1 ? annual * (1 - days / 365) - lost : annual;
      npv += net / (1.1 ** year);
    }
    const reason = !allow && key === 'original' ? '원안 제외' : days > limit ? '공기 초과' : '';
    return {key, title, cost, days, down, npv, reason};
  }
  function render() {
    const [allow,limit,stop] = controls.map(el => Number(el.value));
    id('rate').textContent = stop + '%';
    id('stop').setAttribute('aria-valuetext',stop + '%');
    for (const button of presets) button.setAttribute('aria-pressed', String(button.dataset.opt === [allow,limit,stop].join(',')));
    const rows = options.map(item => evaluate(item,allow,limit,stop))
      .sort((a,b) => Number(!!a.reason) - Number(!!b.reason) || b.npv - a.npv);
    const eligible = rows.filter(item => !item.reason);
    const [best,next] = eligible;
    const original = rows.find(row => row.key === 'original');
    const filmed = rows.find(row => row.key === 'tight+lift');
    const margin = (original.npv - filmed.npv) * 100;
    id('pin').style.left = stop + '%';
    id('marginNote').textContent = '중단 ' + stop + '%일 때 ' + (margin > 0 ? '원안' : '영상 조정안') +
      '의 제조사 NPV가 약 ' + Math.abs(margin).toFixed(1) + '만 원 높습니다.' +
      (original.reason || filmed.reason ? ' (제외 조건과 공기 상한을 풀었을 때)' : '');
    id('rows').replaceChildren(...rows.map((item,i) => {
      const tr = document.createElement('tr');
      tr.dataset.id = item.key;
      tr.className = item.reason ? 'rejected' : i === 0 ? 'first' : '';
      [item.reason || (i+1)+'위',item.title,item.days,item.down.toFixed(2),item.cost.toFixed(3),item.npv.toFixed(3)].forEach((value,j) => {
        const cell = document.createElement(j === 1 ? 'th' : 'td');
        if (j === 1) cell.scope = 'row';
        cell.textContent = value;
        tr.append(cell);
      });
      return tr;
    }));
    id('tally').textContent = '조건 충족 ' + eligible.length + ' / 7';
    id('winner').textContent = best ? best.title : '충족안 없음';
    id('summary').textContent = best
      ? '제조사 NPV ' + best.npv.toFixed(3) + '백만 원 · 공기 ' + best.days + '일 · 생산 중단 ' + best.down.toFixed(2) + '일'
      : '공기 상한을 ' + (allow ? 54 : 56) + '일 이상으로 조정하면 비교할 수 있습니다.';
    id('runner').textContent = next
      ? '차순위는 ' + next.title + '입니다. 두 안의 NPV 차이는 약 ' + ((best.npv - next.npv)*100).toLocaleString('ko-KR',{maximumFractionDigits:1}) + '만 원입니다.'
      : best ? '나머지 안은 조건을 충족하지 못해 차순위가 없습니다.' : '이 조건에서는 추천을 보류합니다.';
    id('reason').textContent = !best ? '상한을 바꾸기 전에 조정할 수 있는 공정부터 확인합니다.'
      : best === original && filmed.reason ? '영상의 59일 조정안은 공기 상한을 넘습니다. 원안은 54일에 마칠 수 있습니다.'
      : best === original ? '원안의 공사비는 영상 속 조정안보다 436.7만 원 높지만, 5일 일찍 가동해 얻는 이익이 비용 차이를 넘습니다.'
      : best === filmed && allow ? '생산 중단이 짧아지자 원안의 조기 가동 이익보다 영상 속 조정안의 공사비 절감 효과가 더 커집니다.'
      : best === filmed ? '원안을 제외하면 영상 속 조정안이 1위입니다. 지지대를 미리 제작하는 안보다 2일 더 걸려도 공사비가 640.2만 원 적습니다.'
      : '영상 속 조정안은 59일이 걸려 상한을 넘습니다. 덕트 지지대인 행거를 미리 제작해 현장 작업을 줄이는 안이 앞섭니다.';
  }
  controls.forEach(el => el.addEventListener('input',render));
  presets.forEach(button => button.addEventListener('click',() => {
    button.dataset.opt.split(',').forEach((v,i) => {controls[i].value = v;});
    render();
  }));
  render();
})();
