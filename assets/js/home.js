// Homepage figures. No dependencies.
// Source: the figures and tables of the two working drafts featured on the page.
// RETURNS and the probabilities were read off Figure 3 of the regime-switching draft, so
// they are approximate. Replace them with the series from the estimation code when available.
{
  // Monthly S&P 500 log return, percent, February 2006 to November 2026.
  const RETURNS = [0.1,1.3,0.6,-3.0,0.2,0.7,2.3,2.6,3.1,1.5,1.4,1.1,-2.2,1.7,4.4,2.4,-2.5,-2.6,1.8,3.6,0.5,-4.5,-1.1,-6.3,-3.1,0.1,5.0,-0.7,-8.9,0.1,0.1,-11.0,-18.5,-6.3,0.2,-10.1,-10.9,9.9,8.5,4.2,0.3,7.3,2.6,2.5,-1.5,5.7,1.0,-3.7,3.4,5.7,-0.4,-9.4,-3.6,6.0,-4.7,8.5,2.7,0.4,6.4,1.8,2.3,0.1,2.6,-1.7,-1.7,-2.8,-6.4,-5.0,10.0,-0.7,1.4,4.4,3.9,2.9,-1.9,-5.4,3.9,1.1,2.2,1.8,-2.0,0.4,1.2,4.9,1.3,3.5,1.6,1.5,-1.2,4.6,-3.1,3.5,4.2,2.7,1.6,-3.4,4.3,0.5,0.8,2.3,1.2,-1.3,3.6,-1.4,2.7,2.1,-1.0,-2.5,5.4,-1.8,1.3,0.5,-1.9,1.0,-6.9,-1.0,7.6,-0.3,-2.2,-5.2,0.7,6.1,0.2,1.4,0.4,3.3,-0.2,-0.2,-1.8,3.3,1.7,1.9,3.7,-0.1,1.1,1.1,0.6,1.8,0.2,2.0,2.3,2.7,1.1,5.0,-4.2,-2.2,0.6,2.1,0.6,3.7,2.8,-0.5,-7.0,1.7,-9.2,7.7,2.5,2.0,1.5,-5.5,6.7,0.2,-1.5,1.9,2.2,3.4,2.7,-1.1,-10.0,-9.3,11.9,3.7,2.0,5.9,5.2,-4.9,-1.5,10.3,2.6,-1.0,2.9,4.4,4.4,0.6,2.3,2.3,1.7,-4.8,6.6,-0.7,3.6,-6.0,-2.3,1.9,-9.2,-0.0,-8.1,8.7,-6.6,-8.1,9.1,3.5,-5.8,5.9,-2.6,3.6,0.9,1.4,6.4,2.1,-2.5,-5.1,-0.8,8.6,3.4,1.9,5.3,1.8,-3.6,5.0,3.0,1.2,2.4,1.6,-0.5,5.6,-2.5,2.7,-2.1,-5.7,0.4,6.1,4.5,1.9,2.1,3.5,2.0,-0.0,0.1,1.4,-1.5,-3.0,10.1,3.8,-1.1,0.4,2.5,-0.6,-1.2,-3.4];
  // Most likely regime in each month: 1 near-zero rates, 2 ordinary expansion, 3 turbulence.
  const REGIME = '2222222222222222221333333333333333333311111111222222211111111111113311111111111111111111111111111111111111221112222222222222222222222222222222222222222222222222222222223331131111111133311133333333333333333333322222222222221122222222222222222222222222';
  // Smoothed probability of that regime, percent.
  const PROB = [100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,98,92,99,98,100,100,100,100,100,100,100,100,99,99,100,100,100,100,100,100,73,92,99,98,100,100,98,94,62,100,100,99,100,100,98,82,93,98,100,100,99,98,100,100,100,99,96,97,92,92,62,99,100,100,100,99,99,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,99,95,68,93,56,57,57,58,51,86,91,100,100,100,100,100,100,100,100,100,100,86,85,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,93,100,96,100,99,84,83,100,100,98,92,100,98,100,100,100,100,100,99,97,100,100,100,100,100,69,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,98,98,92,82,64,58,93,99,100,100,100,99,100,100,100,100,100,100,99,100,100,99,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100];

  const NAMES = { 1: 'near-zero rates', 2: 'ordinary expansion', 3: 'turbulence' };
  const FILL = { 1: 'var(--sage)', 2: 'var(--leaf)', 3: 'var(--crimson)' };
  const T = RETURNS.length, TOP = 15, BOTTOM = -21;
  const x = t => t / T * 100;
  const y = v => (TOP - v) / (TOP - BOTTOM) * 100;

  const plot = document.getElementById('plot');
  const spells = [];
  for (let t = 0; t < T; t++) {
    const last = spells[spells.length - 1];
    if (last && last.r === REGIME[t]) last.to = t + 1;
    else spells.push({ r: REGIME[t], from: t, to: t + 1 });
  }
  const path = 'M' + RETURNS.map((v, t) => x(t + 0.5).toFixed(2) + ' ' + y(v).toFixed(2)).join('L');
  const bands = r => spells.filter(s => !r || s.r === r)
    .map(s => `<rect x="${x(s.from)}" width="${x(s.to - s.from) + (r ? 0 : 0.05)}" y="0" height="100" fill="${FILL[s.r]}"/>`).join('');
  const line = 'fill="none" stroke-width="1.75" stroke-linejoin="round" vector-effect="non-scaling-stroke"';
  plot.insertAdjacentHTML('afterbegin',
    `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <clipPath id="turbulent">${bands('3')}</clipPath>${bands()}
      <line x1="0" x2="100" y1="${y(0)}" y2="${y(0)}" stroke="var(--pine)" stroke-opacity=".35" vector-effect="non-scaling-stroke"/>
      <path d="${path}" stroke="var(--pine)" ${line}/>
      <path d="${path}" stroke="#fff" ${line} clip-path="url(#turbulent)"/>
    </svg>`);
  for (const tick of plot.querySelectorAll('.tick')) tick.style.top = y(+tick.dataset.v) + '%';

  const slider = document.getElementById('month');
  const readout = document.getElementById('readout');
  const cursor = document.getElementById('cursor');
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const show = () => {
    const t = +slider.value;
    const date = MONTHS[(t + 1) % 12] + ' ' + (2006 + Math.floor((t + 1) / 12));
    cursor.style.left = x(t + 0.5) + '%';
    readout.textContent = `${date}: ${NAMES[REGIME[t]]}, with probability ${PROB[t] >= 99.5 ? 'above 99' : Math.round(PROB[t])}%`;
    slider.setAttribute('aria-valuetext', readout.textContent);
  };
  slider.max = T - 1;
  slider.addEventListener('input', show);
  plot.addEventListener('pointermove', e => {
    const box = plot.getBoundingClientRect();
    slider.value = Math.floor((e.clientX - box.left) / box.width * T);
    show();
  });
  show();

  // Mortgage holders in a simulated four-year bust, percent of mortgage holders by year (Figure 4 of the housing draft).
  const UNDERWATER = [20, 58, 73, 73, 46, 35, 26, 12];
  const REFINANCE = [72, 27, 19, 25, 36, 54, 67, 82];
  const DEFAULTS = [4, 4.5, 15, 17, 0.3, 5.3, 0.7, 0.1];
  const svg = document.getElementById('bust');
  const draw = () => {
    const W = svg.clientWidth, H = svg.clientHeight, L = 4, R = 4, up = 34, down = 48;
    if (!W) return;
    const step = (W - L - R) / 8, bar = step * 0.62;
    const cx = i => L + step * (i + 0.5);
    const cy = v => up + (H - up - down) * (1 - v / 90);
    const text = (px, py, s, more = '') => `<text x="${px}" y="${py}" text-anchor="middle" ${more}>${s}</text>`;
    const rect = (i, v, fill) => `<rect x="${cx(i) - bar / 2}" y="${cy(v)}" width="${bar}" height="${cy(0) - cy(v)}" fill="${fill}"/>`;
    const crimson = 'class="strong" style="fill:var(--crimson)"', green = 'class="strong" style="fill:var(--green)"';
    svg.innerHTML =
      `<rect x="${L}" y="0" width="${step * 4}" height="${cy(0)}" fill="var(--sage)"/>` +
      text(L + step * 2, 20, 'Prices falling', 'class="strong"') + text(L + step * 6, 20, 'Back to normal', 'class="strong"') +
      UNDERWATER.map((v, i) => rect(i, v, 'var(--blush)')).join('') +
      DEFAULTS.map((v, i) => rect(i, v, 'var(--crimson)')).join('') +
      `<line x1="${L}" x2="${W - R}" y1="${cy(0)}" y2="${cy(0)}" stroke="var(--ink)"/>` +
      `<polyline points="${REFINANCE.map((v, i) => cx(i) + ',' + cy(v)).join(' ')}" fill="none" stroke="var(--green)" stroke-width="3" stroke-linejoin="round"/>` +
      REFINANCE.map((v, i) => `<circle cx="${cx(i)}" cy="${cy(v)}" r="4.5" fill="var(--green)"/>`).join('') +
      text(cx(0), cy(72) - 12, '72%', green) + text(cx(7), cy(82) - 12, '82%', green) +
      text(cx(2), cy(73) - 8, '73%', crimson) + text(cx(3), cy(73) - 8, '73%', crimson) +
      text(cx(2), cy(15) + 18, '15%', 'class="strong" style="fill:#fff"') + text(cx(3), cy(17) + 18, '17%', 'class="strong" style="fill:#fff"') +
      UNDERWATER.map((v, i) => text(cx(i), cy(0) + 20, i + 1)).join('') +
      text(W / 2, H - 6, 'Year', 'style="fill:var(--meta)"');
  };
  const resize = new ResizeObserver(draw);
  resize.observe(svg);
}
