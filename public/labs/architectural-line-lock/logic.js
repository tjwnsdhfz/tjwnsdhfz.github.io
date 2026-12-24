// Shared, deterministic RGB experiment. No image decoding or browser APIs.
(() => {
  'use strict';
  const width = 192, height = 152, size = width * height;
  const groups = [
    { name: '대지 경계', point: [79, 28] },
    { name: '건물 외곽', point: [41, 42] },
    { name: '보행로', point: [91, 78] },
    { name: '치수선', point: [54, 15] },
    { name: '글자', point: [52, 53] },
    { name: '수목', point: [149, 91] }
  ];
  const dimension = 3;
  const all = (1 << groups.length) - 1;
  const paper = [255, 255, 255], ink = [29, 48, 55];
  const rgb = () => ({ width, height, data: new Uint8Array(size * 3) });
  function paint(image, i, color) {
    image.data.set(color, 3 * i);
  }
  function differs(a, b, i) {
    const j = 3 * i;
    return a.data[j] !== b.data[j] || a.data[j + 1] !== b.data[j + 1] ||
      a.data[j + 2] !== b.data[j + 2];
  }
  function validate(source, other, mask) {
    const { width: w, height: h } = source;
    if (!Number.isSafeInteger(w) || !Number.isSafeInteger(h) || w <= 0 || h <= 0 ||
        [other, mask].some(im => im.width !== w || im.height !== h) ||
        source.data.length !== w * h * 3 || other.data.length !== w * h * 3 ||
        mask.data.length !== w * h) throw new Error('이미지 크기가 일치하지 않습니다.');
    let count = 0;
    for (const value of mask.data) {
      if (value === 255) count++;
      else if (value !== 0) throw new Error('마스크에는 0과 255만 쓸 수 있습니다.');
    }
    if (!count) throw new Error('보호 픽셀이 없습니다. 한 종류 이상 선택하세요.');
    return count;
  }
  function compose(source, treatment, mask) {
    validate(source, treatment, mask);
    const data = new Uint8Array(treatment.data);
    for (let i = 0; i < mask.data.length; i++) {
      if (mask.data[i] === 255) {
        const j = i * 3;
        data.set(source.data.subarray(j, j + 3), j);
      }
    }
    return { width: source.width, height: source.height, data };
  }
  function verify(source, output, mask) {
    const protectedCount = validate(source, output, mask);
    let difference = 0;
    for (let i = 0; i < mask.data.length; i++) {
      if (mask.data[i] === 255 && differs(source, output, i)) difference++;
    }
    return { protectedCount, difference, pass: difference === 0 };
  }

  // Integer drafting coordinates. A bit per layer preserves shared intersections.
  function plan() {
    const lines = new Uint8Array(size), color = rgb(), source = rgb();
    source.data.fill(255);
    color.data.fill(255);
    function mark(layer, x, y) { lines[y * width + x] |= 1 << layer; }
    function fill(x, y, w, h, tone) {
      for (let v = y; v < y + h; v++)
        for (let u = x; u < x + w; u++) paint(color, v * width + u, tone);
    }
    function stroke(layer, ...points) {
      let [x, y] = points;
      mark(layer, x, y);
      for (let j = 2; j < points.length; j += 2) {
        const dx = points[j] - x, dy = points[j + 1] - y;
        const steps = Math.max(Math.abs(dx), Math.abs(dy));
        for (let k = 1; k <= steps; k++)
          mark(layer, x + Math.round(dx * k / steps), y + Math.round(dy * k / steps));
        x += dx; y += dy;
      }
    }
    const glyph = {
      A: ['01110','10001','10001','11111','10001','10001','10001'],
      B: ['11110','10001','10001','11110','10001','10001','11110'],
      C: ['01111','10000','10000','10000','10000','10000','01111'],
      N: ['10001','11001','11001','10101','10011','10011','10001'],
      4: ['00010','00110','01010','10010','11111','00010','00010'],
      8: ['01110','10001','10001','01110','10001','10001','01110'],
      m: ['00000','00000','11010','10101','10101','10101','10101']
    };
    function label(x, y, text) {
      for (const ch of text) {
        glyph[ch].forEach((row, v) => [...row].forEach((bit, u) => {
          if (bit === '1') mark(4, x + u, y + v);
        }));
        x += 7;
      }
    }
    fill(24, 28, 145, 97, [214, 230, 209]);
    fill(0, 130, width, 17, [219, 225, 226]);
    for (let x = 3; x < width; x += 13) fill(x, 138, 7, 1, paper);
    stroke(0, 95,124, 24,124, 24,28, 168,28, 168,124, 108,124);
    stroke(0, 0,130, 94,130); stroke(0, 109,130, 191,130);
    stroke(0, 0,146, 191,146);
    // Path spines and the south entrance.
    const sand = [248, 227, 181];
    fill(24, 78, 145, 10, sand); fill(95, 28, 14, 103, sand);
    stroke(2, 24,78, 95,78, 95,28); stroke(2, 108,28, 108,78, 168,78);
    stroke(2, 24,87, 95,87, 95,130); stroke(2, 108,130, 108,87, 168,87);
    for (let y = 115; y <= 128; y += 3) stroke(2, 96,y, 107,y);
    // L-shaped block A, courtyard block B and bar C.
    const roof = [237, 177, 144], edge = [255, 217, 189];
    fill(41,42,41,19,roof); fill(41,61,19,10,roof);
    stroke(1, 41,42, 81,42, 81,60, 59,60, 59,70, 41,70, 41,42);
    stroke(1, 44,67, 44,45, 78,45);
    fill(119,40,40,29,roof); fill(129,49,20,11,edge);
    stroke(1, 119,40, 158,40, 158,68, 119,68, 119,40);
    stroke(1, 129,49, 148,49, 148,59, 129,59, 129,49);
    fill(46,96,40,20,roof);
    stroke(1, 46,96, 85,96, 85,115, 46,115, 46,96);
    stroke(1, 49,112, 82,112); stroke(1, 49,99, 82,99);
    label(52,49,'A'); label(136,51,'B'); label(64,102,'C');
    for (const [x,y,r] of [[32,38,5],[32,53,4],[32,68,5],[70,69,4],[86,68,5],
        [33,99,5],[36,114,5],[121,99,7],[137,109,8],[149,97,6],[158,113,5],
        [117,116,4],[156,75,2],[87,35,3]]) {
      for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) {
        const d = Math.hypot(u,v);
        if (d <= r + 0.5) paint(color, (y+v)*width + x+u, [140, 191, 158]);
        if (Math.abs(d - r) <= 0.5 || (u === 0 && v === 0)) mark(5,x+u,y+v);
      }
    }
    stroke(3, 19,15, 173,15); stroke(3, 12,23, 12,129);
    for (const x of [24,168]) {
      stroke(3, x,10, x,25); stroke(3, x-3,18, x+3,12);
    }
    for (const y of [28,124]) {
      stroke(3, 7,y, 21,y); stroke(3, 9,y+3, 15,y-3);
    }
    label(87,4,'48m'); label(178,26,'N');
    stroke(0, 180,37, 176,49, 180,46, 184,49, 180,37, 180,56);
    for (let i = 0; i < size; i++) if (lines[i]) paint(source, i, ink);
    return { lines, source, color };
  }

  function experiment(shift = 2, selection = all) {
    if (![0, 1, 2].includes(shift)) throw new Error('밀림은 0, 1, 2px 중 하나입니다.');
    if (!Number.isInteger(selection) || selection < 0 || selection > all)
      throw new Error('선 종류를 확인하세요.');
    const { lines, source, color: treatment } = plan();
    const mask = { width, height, data: new Uint8Array(size) };
    const shifted = new Uint8Array(size);
    for (let i = 0; i < size; i++) {
      if (!lines[i]) continue;
      if (lines[i] & selection) mask.data[i] = 255;
      const x = i % width, y = Math.floor(i / width);
      // Displace ink only, never move the underlying registered color fields.
      const offset = (x < 110 && y < 90) || (x > 108 && y >= 90 && y < 130) ? shift : 0;
      if (offset && (x + 3*y) % 23 < 2) continue;
      const dest = i + offset * (width + 1);
      paint(treatment, dest, ink);
      if (!lines[dest]) shifted[dest] = 1;
    }
    const output = compose(source, treatment, mask);
    const stats = verify(source, output, mask);
    Object.assign(stats, { restored: 0, damaged: 0, fill: 0, spill: 0 });
    const map = rgb(), classes = new Uint8Array(size);
    for (let i = 0; i < size; i++) {
      const x = i % width, y = Math.floor(i / width);
      let tone = paper;
      if (mask.data[i] && differs(source, treatment, i)) {
        stats.restored++; classes[i] = 1;
        tone = (x+y) % 5 ? [0, 98, 89] : [100, 196, 179];
      } else if (!mask.data[i] && lines[i] && differs(source, output, i)) {
        stats.damaged++; classes[i] = 2;
        tone = (x+y) % 4 < 2 ? [182, 27, 31] : [255, 119, 78];
      } else if (shifted[i]) {
        stats.spill++; classes[i] = 3;
        tone = (x+y) % 3 ? [140, 128, 186] : [237, 233, 250];
      } else if (!lines[i] && differs(source, output, i)) {
        stats.fill++; classes[i] = 4;
        tone = x % 3 === 0 && y % 3 === 0 ? [192, 154, 86] : [249, 238, 208];
      } else if (lines[i]) tone = [159, 169, 174];
      paint(map, i, tone);
    }
    return { source, treatment, mask, output, map, classes, lines, stats };
  }
  globalThis.LineLock = { width, height, groups, dimension, all, compose, verify, experiment };
})();
