// Loaded once after each simulator's controls have initialized.
(() => {
  'use strict';
  const query = /^\?study=([123])$/.exec(location.search);
  const route = /\/labs\/([a-z-]+)\/(?:index\.html)?$/.exec(location.pathname);
  const back = document.querySelector('.back-study');
  if (!query || !route || !back) return;
  const slug = route[1];
  if (back.hash !== '#labs/' + slug) return;
  const choice = Number(query[1]) - 1;
  back.hash += '/' + query[1];

  const byId = id => document.getElementById(id);
  function change(element, value, type = 'input') {
    element.value = String(value);
    element.dispatchEvent(new Event(type, { bubbles: true }));
  }

  // Start from the comparison's input case. Use the simulator's own normal
  // validation and rendering paths so Reset still restores its original state.
  switch (slug) {
    case 'datumguard':
      change(byId('gap'), [300, 1, 1.0001][choice]);
      break;
    case 'hillu': {
      // Select a representative month; the group summary covers the full sample.
      const [source, month, day] = [
        ['KR', '2021-08', 15], ['KR', '2021-08', 18], ['FR', '2010-04', 15],
      ][choice];
      const i = globalThis.Hillu.cases.findIndex(c => c.source === source && c.month === month);
      if (i >= 0) {
        change(byId('case'), i, 'change');
        change(byId('day'), day);
      }
      break;
    }
    case 'water-battery':
      byId('peopleNum').value = '2500';
      change(byId('rainNum'), [100, 80, 140][choice]);
      break;
    case 'archipanel-studio': {
      // Use the corrected frame in each case. The first original frame extends
      // 1 mm past the A3 board and is invalid in the interactive editor.
      const [x, y] = [[271, 97], [286, 71], [271, 79]][choice];
      byId('xMm').value = String(x);
      change(byId('yMm'), y);
      break;
    }
    case 'architectural-line-lock': {
      const layer = [globalThis.LineLock.dimension, 4, 5][choice];
      const box = document.querySelectorAll('#layers input[type="checkbox"]')[layer];
      box.checked = false;
      box.dispatchEvent(new Event('change', { bubbles: true }));
      break;
    }
    // Do not assign the viewer's BIM approvals. The receipt and transcript
    // editors also have no controls equivalent to their comparison scenarios.
  }
})();
