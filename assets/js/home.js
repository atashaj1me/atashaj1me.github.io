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

  // A simulated four-year bust, per 100 mortgage holders in each year (Figure 4 of the housing draft).
  // The sufficient condition in years 2 and 3 was read off the figure; the text gives years 1 and 4.
  const NECESSARY = [20, 57, 73, 73];
  const SUFFICIENT = [8, 24, 42, 48];
  const DEFAULTS = [4, 4, 15, 17];
  const svg = document.getElementById('bust');
  const draw = () => {
    const W = svg.clientWidth;
    if (!W) return;
    const words = W > 480 ? 62 : 0, gap = W > 480 ? 38 : 28;
    const cell = Math.min(16.5, (W - words - 4 * gap) / 20), size = cell - 2.5;
    const top = 26, base = top + 20 * cell, below = base + 36;
    const left = year => year * (5 * cell + gap);
    const house = (px, py, fill) =>
      `<path transform="translate(${px} ${py}) scale(${size})" d="M.5 0L1 .42V1H0V.42Z" fill="var(--${fill})"/>`;
    const text = (px, py, s, more = '') => `<text x="${px}" y="${py}" ${more}>${s}</text>`;
    const level = (year, n, name) => {
      const py = base - Math.ceil(n / 5) * cell - 1, px = left(year) + 5 * cell;
      return `<line x1="${left(year) - 2}" x2="${px + 22}" y1="${py}" y2="${py}" stroke="var(--ink)"/>` +
        text(px + 3, py + 15, n, 'class="strong"') + (words && year === 3 ? text(px + 26, py + 5, name) : '');
    };
    svg.style.height = below + 4 * cell + 'px';
    svg.innerHTML = [0, 1, 2, 3].map(year => {
      let out = `<g><title>Year ${year + 1}: ${NECESSARY[year]} of 100 meet the necessary condition, ${SUFFICIENT[year]} the sufficient condition, and ${DEFAULTS[year]} default.</title>`;
      out += text(left(year), 14, 'Year ' + (year + 1), 'class="strong"');
      for (let n = 0; n < 100; n++) {
        const fill = n < SUFFICIENT[year] ? 'crimson' : n < NECESSARY[year] ? 'rose' : 'green';
        out += house(left(year) + n % 5 * cell, base - (Math.floor(n / 5) + 1) * cell, fill);
      }
      for (let n = 0; n < DEFAULTS[year]; n++)
        out += house(left(year) + n % 5 * cell, below + Math.floor(n / 5) * cell, 'ink');
      return out + text(left(year) + 5 * cell + 3, below + cell - 2, DEFAULTS[year], 'class="strong"') +
        level(year, NECESSARY[year], 'necessary') + level(year, SUFFICIENT[year], 'sufficient') + '</g>';
    }).join('') + text(0, below - 10, 'Default that year');
  };
  const resize = new ResizeObserver(draw);
  resize.observe(svg);
}
