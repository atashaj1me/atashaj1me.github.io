// Homepage figures. No dependencies.
// Source: the figures and tables of the papers featured on the page.
// The probabilities were read off Figure 3 of the regime-switching draft, so they are
// approximate. Replace them with the series from the estimation code when available.
{
  const { RETURNS, REGIME } = MARKET; // assets/js/market.js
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
  new ResizeObserver(draw).observe(svg);
}
