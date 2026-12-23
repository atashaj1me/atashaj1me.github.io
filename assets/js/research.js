// Interactive figures of the research page. No dependencies.
// Source: the papers they sit beside. Table, figure, and equation numbers refer to those drafts.
{
  const $ = id => document.getElementById(id);
  const chosen = name => document.querySelector(`input[name="${name}"]:checked`).value;
  const onInput = (lab, draw) => { $(lab).addEventListener('input', draw); draw(); };
  // Plays a figure: frame(seconds) draws it and returns false at the end. Using any control stops it.
  const onPlay = (button, lab, frame) => {
    let playing = 0;
    $(button).addEventListener('click', () => {
      const start = performance.now(), run = playing = start;
      const step = now => {
        if (playing === run && frame(Math.max(0, now - start) / 1000)) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    const stop = event => { if (event.target.closest('.controls')) playing = 0; };
    $(lab).addEventListener('pointerdown', stop);
    $(lab).addEventListener('keydown', stop);
  };
  const choose = (name, value) => { document.querySelector(`input[name="${name}"][value="${value}"]`).checked = true; };
  const text = (x, y, s, more = '') => `<text x="${x}" y="${y}" ${more}>${s}</text>`;
  const middle = 'text-anchor="middle"';
  const percent = (v, digits = 2) => (v < 0 ? '−' : '') + Math.abs(v * 100).toFixed(digits) + '%';
  // An arrow from (x1, y1) to (x2, y2), bent sideways by a share of its length.
  const arrow = (x1, y1, x2, y2, color, width = 2, bend = 0) => {
    const cx = (x1 + x2) / 2 - (y2 - y1) * bend, cy = (y1 + y2) / 2 + (x2 - x1) * bend;
    const a = Math.atan2(y2 - cy, x2 - cx), size = 5 + width * 1.6;
    const tip = side => `${x2 - size * Math.cos(a + side * 0.45)} ${y2 - size * Math.sin(a + side * 0.45)}`;
    return `<path d="M${x1} ${y1}Q${cx} ${cy} ${x2 - size * 0.7 * Math.cos(a)} ${y2 - size * 0.7 * Math.sin(a)}" fill="none" stroke="var(--${color})" stroke-width="${width}"/>` +
      `<path d="M${x2} ${y2}L${tip(1)}L${tip(-1)}Z" fill="var(--${color})"/>`;
  };

  // ----- Housing choice -----
  // Calibration in Table 1; ages 25 to 79, retirement at 65.
  const ECONOMY = {
    normal: { real: 0.02, inflation: 0.02, house: 0.035, rent: 0.0475 },
    inflation: { real: 0.015, inflation: 0.05, house: 0.05, rent: 0.0475 },
    bust: { real: 0, inflation: 0.01, house: -0.05, rent: 0.0575 },
  };
  const LAST_AGE = 79, DEPRECIATION = 0.022, HOUSING_SHARE = 0.2, OWNER_PREMIUM = 1.015, DEFAULT_COST = 0.1;
  const earnings = age => age < 65 ? Math.exp(0.04 * (age - 25) - 0.0008 * (age - 25) ** 2) : 0.65 * earnings(64);
  // Yearly cost of owning and of renting one unit of house value: the two sides of condition (89).
  const owning = e => 1 - (1 - DEPRECIATION) * Math.exp(e.house - e.inflation - e.real);
  const renting = e => OWNER_PREMIUM * e.rent;
  // An owner's cost of living relative to a renter's, and the right side of (90) without savings.
  const livingCost = e => Math.min(1, owning(e) / renting(e)) ** HOUSING_SHARE;
  const limit = (age, e) => {
    let future = 0;
    for (let k = 0; age + k <= LAST_AGE; k++) future += Math.exp(-k * e.real) * earnings(age + k);
    return (1 - livingCost(e)) * future + livingCost(e) * DEFAULT_COST * earnings(age);
  };
  // Limits on the balance due per 100 of house value, from the calibration in Table 1:
  // refinancing, LTV - kappa_ref (106); necessary condition, (1 - kappa)(1 - delta) (69);
  // sufficient condition in the bust state, (1 - delta) + kappa_def * income / house value (90).
  const REFINANCE = 100 * (0.9 - 0.01), NECESSARY = 100 * (1 - 0.05) * (1 - 0.022);
  const INCOME = 100 / 4; // yearly income per 100 of house value before the fall (illustrative)
  const sufficient = value => 100 * (1 - 0.022) + 100 * 0.1 * INCOME / value;
  const DEBTS = [50, 75, 88]; // per 100 of house value before the fall (illustrative)
  const LOANS = Array.from({ length: 100 }, (_, n) => 35 + 54 * Math.sqrt((n + 0.5) / 100)); // 100 owners (illustrative)
  const FATES = [
    ['green', 'Can refinance', 'It has enough of its own in the house to move to a cheaper loan.'],
    ['mint', 'Stuck with its loan', 'It cannot refinance without cash. Selling still repays the loan, so it never defaults.'],
    ['leaf', 'Barely afloat', 'Selling would no longer cover the loan and the costs of selling. It may default.'],
    ['rose', 'Underwater, waits', 'It owes more than the house is worth. Prices may recover, so most such owners hold on.'],
    ['crimson', 'Underwater, defaults', 'There is no recovery to wait for, so it leaves the house to the bank.'],
    ['mint', 'Underwater, stays', 'Owning is cheaper than renting again, so it would lose too much by leaving.'],
  ];
  const fate = (debt, value) => {
    const ratio = 100 * debt / value;
    const zone = [REFINANCE, NECESSARY, sufficient(value)].filter(limit => ratio > limit).length;
    return zone < 3 ? zone : { over: 5, ends: 3, forever: 4 }[chosen('bust')];
  };
  const flood = $('flood'), fall = $('fall');
  // A house 100 units high with its roof at (x, y).
  const house = (x, y, w, h, color, lit) => {
    const eaves = y + h * 0.42, left = x - w / 2, pane = lit ? '#fff' : 'var(--ink)';
    const box = (px, py, pw, ph, fill) => `<rect x="${left + px * w}" y="${eaves + py * h}" width="${pw * w}" height="${ph * h}" fill="${fill}"/>`;
    return `<rect x="${left + w * 0.72}" y="${y + h * 0.06}" width="${w * 0.1}" height="${h * 0.3}" fill="var(--pine)"/>` +
      `<path d="M${x} ${y}L${x + w * 0.58} ${eaves}H${x - w * 0.58}Z" fill="var(--pine)"/>` +
      `<rect x="${left}" y="${eaves}" width="${w}" height="${h * 0.58}" fill="var(--${color})"/>` +
      box(0.12, 0.12, 0.2, 0.17, pane) + box(0.68, 0.12, 0.2, 0.17, pane) + box(0.41, 0.24, 0.18, 0.34, 'var(--pine)');
  };
  const person = (x, feet) => `<g fill="var(--ink)"><circle cx="${x}" cy="${feet - 25}" r="5.5"/>` +
    `<path d="M${x - 6} ${feet - 8}V${feet - 14}a6 5 0 0 1 12 0V${feet - 8}H${x + 4}V${feet}H${x - 4}V${feet - 8}Z"/></g>`;
  // 100 small houses, of which some are filled: [how many, color] in turn.
  const hundred = (groups, label) => {
    const fill = n => { for (const [count, color] of groups) { if (n < count) return color; n -= count; } return 'rule'; };
    return `<svg viewBox="0 0 200 100" role="img" aria-label="${label}">` + Array.from({ length: 100 }, (_, n) =>
      `<path transform="translate(${n % 20 * 10 + 1} ${Math.floor(n / 20) * 20 + 4}) scale(8 14)" d="M.5 0L1 .42V1H0V.42Z" fill="var(--${fill(n)})"/>`).join('') + '</svg>';
  };
  // Owners past the sufficient condition: all default if the bust never ends (Proposition 4.1), and none if it
  // is over, as the limit of normal times (60 at age 45) lies below every house in the figure.
  // In the simulated bust, 10 to 29 percent a year do (Section 5).
  const drawLeavers = value => {
    const deep = LOANS.filter(loan => 100 * loan / value > sufficient(value)).length, low = Math.round(deep * 0.1), high = Math.round(deep * 0.29);
    $('deep').textContent = deep ? `${deep} of them are deep under water. Red: leaves within a year. Pink: keeps paying.` : 'None of them is deep under water yet, so nobody leaves.';
    $('leavers').innerHTML = [['over', 0, 0, 'if the bust is over'], ['ends', low === high ? low : `${low} to ${high}`, low, 'if it ends one day'], ['forever', deep, deep, 'if it never ends']].map(([expect, leave, count, when]) =>
      `<div${expect === chosen('bust') ? ' class="on"' : ''}>${hundred([[count, 'crimson'], [deep - count, 'rose'], [100, 'leaf']], `${leave} of 100 leave`)}<p><b>${leave}</b> ${when}</p></div>`).join('');
  };
  // Renters free to buy who buy within a year (Section 5, Figure 5). The level of house prices moves only
  // the size of the house that they get for the same money, one for one (Proposition 3.3).
  // Why they buy or wait: a year in a home worth 100, the two sides of condition (89).
  const drawCosts = bust => {
    const svg = $('own-rent'), W = svg.clientWidth, wide = W > 520, w = wide ? (W - 28) / 2 : W;
    if (!W) return;
    svg.style.height = `${wide ? 172 : 358}px`;
    svg.innerHTML = [['In a normal year', ECONOMY.normal, 'Rising prices pay most of the interest.', 'Owning costs less: buy'], ['In the bust', ECONOMY.bust, 'Falling prices are added to the bill.', 'Renting costs less: wait']].map(([title, e, why, verdict], n) => {
      const left = wide ? n * (w + 28) : 0, top = wide ? 0 : n * 186, bars = left + 78, unit = (w - 118) / 8, on = bust === (n === 1);
      const repairs = 100 * DEPRECIATION, own = 100 * owning(e), rent = 100 * renting(e), rest = own - repairs, gain = Math.max(0, 100 * (1 - DEPRECIATION) * Math.exp(-e.real) * (Math.exp(e.house - e.inflation) - 1));
      const bar = (from, size, y, color, more = '') => `<rect x="${bars + from * unit}" y="${top + y}" width="${size * unit}" height="26" fill="var(--${color})" ${more}/>`;
      return `<rect x="${left}" y="${top}" width="${w}" height="4" fill="var(--${on ? 'pine' : 'rule'})"/>` + (on ? `<rect x="${left}" y="${top + 4}" width="${w}" height="168" fill="var(--leaf)" fill-opacity=".45"/>` : '') +
        text(left + 8, top + 25, title + (on ? ' (shown now)' : ''), 'class="strong"') +
        person(left + 19, top + 65) + text(left + 38, top + 58, 'Rent') + bar(0, rent, 40, 'green') + text(bars + rent * unit + 6, top + 58, rent.toFixed(1), 'class="strong"') +
        house(left + 19, top + 74, 24, 28, 'green', true) + text(left + 38, top + 94, 'Own') + bar(0, repairs, 76, 'mint') + bar(repairs, rest, 76, n ? 'crimson' : 'meta') +
        text(bars + repairs * unit / 2, top + 93, 'repairs', `${middle} class="tiny"`) + (n ? text(bars + (repairs + rest / 2) * unit, top + 93, 'price fall', `${middle} class="tiny light"`) : bar(own, gain, 76, 'none', 'style="fill:none" stroke="var(--green)" stroke-width="1.5" stroke-dasharray="4 3"')) +
        text(bars + (own + (n ? 0 : gain)) * unit + 6, top + 94, own.toFixed(1), 'class="strong"') +
        text(left + 8, top + 126, why) + `<rect x="${left + 8}" y="${top + 136}" width="${w - 16}" height="27" fill="var(--${n ? 'crimson' : 'green'})"/>` + text(left + w / 2, top + 154, verdict, `${middle} class="strong light"`);
    }).join('');
  };
  const drawRenters = value => {
    const expect = chosen('bust'), buy = value === 100 ? 15 : expect === 'over' ? 62 : 0, size = 100 / value;
    drawCosts(value < 100 && expect !== 'over');
    $('renters-why').textContent = value === 100 ? 'A normal year: some renters have saved enough, and buy.'
      : expect === 'over' ? 'Owning is cheaper than renting again, and many of those who waited come back at once.'
        : 'Houses are cheaper, yet nobody buys. A buyer would also pay for the next fall in prices, so renting costs less.';
    $('buyers').innerHTML = `${hundred([[buy, 'green']], `${buy} of 100`)}<p><b>${buy}</b> buy within a year</p>`;
    $('same-money-out').innerHTML = `<b>${size.toFixed(1)}</b> times the house for the same money`;
    const svg = $('same-money'), W = svg.clientWidth, H = svg.clientHeight, side = Math.min(74, W * 0.32);
    if (!W) return;
    const home = (x, scale, color) => { const h = side * Math.sqrt(scale); return house(x, H - 22 - h, h, h, color, true); };
    svg.innerHTML = home(W * 0.22, 1, 'leaf') + home(W * 0.72, size, 'green') +
      text(W * 0.22, H - 4, 'Before', 'text-anchor="middle" class="quiet"') + text(W * 0.72, H - 4, 'Now', 'text-anchor="middle" class="quiet"');
  };
  // Renters over a bust of a chosen length. The paper simulates four years: nobody buys, then 62 of 100 do.
  // Those who wait are counted from the 15 of 100 who buy in a normal year.
  const drawWait = () => {
    const length = Math.round($('wait').value), waiting = year => Math.round(100 * (1 - 0.85 ** year));
    const svg = $('waiting'), W = svg.clientWidth, H = svg.clientHeight;
    $('wait-out').textContent = `${length} year${length > 1 ? 's' : ''}`;
    $('wait-reading').textContent = `Nobody buys while the bust goes on. After ${length} year${length > 1 ? 's' : ''}, about ${waiting(length)} of 100 renters would have bought in normal times and are waiting. ` +
      (length === 4 ? 'When the bust ends, 62 of 100 buy in the first year.' : 'When the bust ends, they come back together.');
    if (!W) return;
    const column = W / 10, base = H - 40, bar = column * 0.72, x = n => column * (n + 0.5), y = v => base - v / 80 * (base - 24), after = length + 1;
    const block = (n, v, color) => `<rect x="${x(n) - bar / 2}" y="${y(v)}" width="${bar}" height="${base - y(v)}" fill="var(--${color})"/>` + text(x(n), y(v) - 6, v, 'text-anchor="middle" class="strong"');
    svg.innerHTML = `<rect x="${column}" y="0" width="${column * length}" height="${base}" fill="var(--rose)" fill-opacity=".2"/>` +
      text(column + 6, 16, W > 420 && length > 2 ? 'Bust: nobody buys, more wait' : 'Bust') + block(0, 15, 'green') +
      Array.from({ length }, (_, n) => block(n + 1, waiting(n + 1), 'rose') + text(x(n + 1), H - 23, n + 1, 'text-anchor="middle" class="quiet"')).join('') +
      (length === 4 ? block(after, 62, 'green') : arrow(x(after), base - 4, x(after), y(waiting(length)), 'green', 5)) +
      `<line x2="${W}" y1="${base}" y2="${base}" stroke="var(--ink)"/>` +
      text(0, H - 5, W > 420 ? 'Normal year' : 'Normal', 'class="small quiet"') + text(length > 6 ? W : x(after), H - 5, 'After', `text-anchor="${length > 6 ? 'end' : 'middle'}" class="small quiet"`) +
      (length > 4 || W > 420 && length > 2 ? text(x((length + 1) / 2 + (W > 420 ? 0 : 0.8)), H - 5, 'Years of bust', 'text-anchor="middle" class="small quiet"') : '');
  };
  const drawHousing = () => {
    const value = 100 - fall.value, fates = DEBTS.map(debt => fate(debt, value));
    $('fall-out').textContent = `${100 - value}%`;
    drawLeavers(value);
    drawRenters(value);
    drawWait();
    $('fates').innerHTML = fates.map(f => `<p style="--z:var(--${FATES[f][0]})"><b>${FATES[f][1]}</b> ${FATES[f][2]}</p>`).join('');
    $('expect').textContent = !fates.some(f => f > 2) ? 'No one is deep enough under water yet, so what they expect does not matter.'
      : chosen('bust') === 'over' ? 'Prices rise from here, and the houses with them. Even owners deep under water keep paying.'
      : chosen('bust') === 'ends' ? 'A house under water may rise again, so waiting is worth something. Most owners hold on.'
        : 'The house will never rise again, so waiting is worth nothing. Every owner this deep leaves the house to the bank.';
    const W = flood.clientWidth, H = flood.clientHeight, column = W / 3, unit = 1.15, water = 96;
    if (!W) return;
    const w = Math.min(112, column * 0.68), h = 100 * unit;
    const waves = `M0 ${water}` + `q${W / 48} -5 ${W / 24} 0t${W / 24} 0`.repeat(12);
    const sea = opacity => `<path d="${waves}V${H}H0Z" fill="var(--leaf)" fill-opacity="${opacity}"/>`;
    flood.innerHTML = sea(0.5) + DEBTS.map((debt, i) => {
      const x = column * (i + 0.5), roof = water - (value - debt) * unit, left = fates[i] === 4;
      // The owner stands on the roof, or swims once the roof is under water.
      return house(x, roof, w, h, FATES[fates[i]][0], !left) + (left ? '' : person(x, Math.min(roof + 2, water + 13)));
    }).join('') +
      sea(0.28) + `<path d="${waves}" fill="none" stroke="var(--green)" stroke-width="2"/>` +
      // An owner who defaults leaves by boat, and the house goes to the bank.
      DEBTS.map((debt, i) => {
        const x = column * (i + 0.5);
        const sign = water - (value - debt) * unit + h * 0.5;
        return fates[i] === 4 ? person(x, water + 2) + `<path d="M${x - 24} ${water - 7}H${x + 24}L${x + 15} ${water + 6}H${x - 15}Z" fill="var(--ink)"/>` +
          `<rect x="${x - 25}" y="${sign}" width="50" height="22" fill="#fff" stroke="var(--ink)"/>` + text(x, sign + 16, 'Bank', 'text-anchor="middle" class="strong"') : '';
      }).join('') +
      DEBTS.map((debt, i) => {
        const equity = value - debt;
        return text(column * (i + 0.5), H - 10, `<tspan class="strong">${Math.abs(equity)}</tspan> ${equity < 0 ? 'under' : 'above'}${W > 330 ? ' water' : ''}`, 'text-anchor="middle"');
      }).join('');
  };
  onPlay('play', 'housing-lab', t => {
    fall.value = Math.min(40, t * 6.7);
    drawHousing();
    return +fall.value < 40;
  });
  onPlay('play-wait', 'housing-lab', t => {
    $('wait').value = Math.min(8, 1 + t * 1.2);
    drawWait();
    return +$('wait').value < 8;
  });
  onInput('housing-lab', drawHousing);
  new ResizeObserver(drawHousing).observe(flood);

  // The theory in four pictures.
  const sea = (y, W, H) => `<rect y="${y}" width="${W}" height="${Math.max(0, H - y)}" fill="var(--leaf)" fill-opacity=".4"/><line x2="${W}" y1="${y}" y2="${y}" stroke="var(--green)" stroke-width="2"/>`;

  // 1. The two bills (Proposition 4.1), in months of income. A column of coins is a year.
  const plural = months => `${months} month${months === 1 ? '' : 's'}`;
  const drawPenalty = () => {
    const name = chosen('economy'), e = ECONOMY[name], age = +chosen('age'), stay = +$('hole').value;
    const leave = 12 * limit(age, e) / earnings(age), fee = 12 * livingCost(e) * DEFAULT_COST, stays = stay <= leave;
    const svg = $('penalty'), W = svg.clientWidth;
    $('hole-out').textContent = plural(stay) + ' of income';
    $('penalty-reading').textContent = (name === 'bust'
      ? 'In a bust, owning costs more than renting, so an owner who leaves loses nothing by renting. Only the small cost of the default itself is left on the scales. '
      : `A year in a home worth 100 costs ${(owning(e) * 100).toFixed(1)} to own but ${(renting(e) * 100).toFixed(1)} to rent. Giving that up for life is a large bill, and it is larger for the young. `);
    if (!W) return;
    const mid = W / 2, arm = Math.min(150, W * 0.27), pivot = 170, coin = Math.min(26, W / 13), tilt = Math.max(-1, Math.min(1, (stay - leave) / 18)) * 26;
    // Coins on a pan whose middle is at (x, y): [months, color] in turn, 12 to a column.
    const coins = (x, y, groups) => {
      const colors = groups.flatMap(([months, color]) => Array(Math.round(months)).fill(color)), columns = Math.ceil(colors.length / 12);
      return colors.map((color, n) => `<rect x="${x + (Math.floor(n / 12) - columns / 2) * coin + 1}" y="${y - (n % 12 + 1) * 7}" width="${coin - 2}" height="6" rx="3" fill="var(--${color})"/>`).join('');
    };
    const pan = (x, y, light) => `<rect x="${x - coin * 2.6}" y="${y}" width="${coin * 5.2}" height="5" rx="2" fill="var(--${light ? 'pine' : 'meta'})"/>`;
    const left = pivot + tilt, right = pivot - tilt, bold = `${middle} class="strong"`, unit = W > 340 ? ' of income' : '';
    svg.innerHTML = text(mid - arm, 16, 'Bill of staying', bold) + text(mid - arm, 35, plural(stay) + unit, middle) +
      text(mid + arm, 16, 'Bill of leaving', bold) + text(mid + arm, 35, plural(Math.round(leave)) + unit, middle) +
      coins(mid - arm, left, [[stay, 'leaf']]) + coins(mid + arm, right, [[fee, 'crimson'], [Math.round(leave) - Math.round(fee), 'rose']]) +
      pan(mid - arm, left, stays) + pan(mid + arm, right, !stays) +
      `<path d="M${mid - arm} ${left + 5}V${left + 26}L${mid + arm} ${right + 26}V${right + 5}" fill="none" stroke="var(--pine)" stroke-width="4" stroke-linejoin="round"/>` +
      `<path d="M${mid} ${pivot + 26}L${mid + 20} 252H${mid - 20}Z" fill="var(--pine)"/>` +
      `<rect x="${mid - 125}" y="262" width="250" height="32" fill="var(--${stays ? 'green' : 'crimson'})"/>` +
      text(mid, 283, stays ? 'The owner stays' : 'The owner leaves', `${middle} class="strong light"`);
  };
  onInput('penalty-lab', drawPenalty);
  new ResizeObserver(drawPenalty).observe($('penalty'));
  onPlay('play-hole', 'penalty-lab', t => {
    $('hole').value = Math.min(48, t * 7);
    drawPenalty();
    return +$('hole').value < 48;
  });

  // 2. The date of default (Corollary 4.1), for an adjustable rate mortgage without a premium.
  const BEFORE = -2, AFTER = 12, // the two columns before today hold labels
    START_AGE = 35, SCALE = 25 / earnings(START_AGE); // 100 = the house = 4 years of income
  // The owner buys a house worth 100 today with a down payment of `down`, and pays from the next year on.
  const timeline = (down, length) => {
    const at = t => t >= 1 && t <= length ? ECONOMY.bust : ECONOMY.normal;
    const rate = e => Math.exp(e.real + e.inflation) - 1;
    // Share of the balance due, interest included, that the yearly payment covers.
    const paid = t => { const i = rate(at(t - 1)); return t < 1 ? 0 : i / (1 - (1 + i) ** -(LAST_AGE + 1 - START_AGE - t)) / (1 + i); };
    const carry = t => (1 - paid(t)) * Math.exp(at(t).real + at(t).inflation - at(t + 1).inflation);
    const years = [{ t: 0, equity: down }];
    for (let t = 1, value = 100, due = 100 - down; t <= AFTER; t++) {
      due *= carry(t - 1);
      value *= Math.exp(at(t).house - at(t).inflation);
      years.push({ t, equity: (1 - DEPRECIATION) * value - due, cutoff: -limit(START_AGE + t, at(t)) * SCALE });
    }
    return years;
  };
  const DOWN = [10, 15, 20, 25, 30, 35, 40]; // from the loan-to-value limit of 0.9 in Table 1
  const drawTiming = (now = AFTER) => {
    const chosenDown = +$('down').value, length = +$('length').value, svg = $('timing'), W = svg.clientWidth;
    const owners = DOWN.map(down => { const years = timeline(down, length); return { down, years, end: years.find(y => y.equity < y.cutoff) }; });
    const { years, end } = owners.find(o => o.down === chosenDown), span = n => `${n} year${n > 1 ? 's' : ''}`;
    const until = Math.min(now, end ? end.t : length + 2, AFTER), gone = end && until >= end.t, left = owners.filter(o => o.end).length;
    $('down-out').textContent = `${chosenDown}%`;
    $('length-out').textContent = span(length);
    $('timing-reading').textContent = now < 0.5 ? 'The owner buys the house. The ground under it is the down payment.'
      : now <= length + 0.5 && now < AFTER ? 'The bust has arrived. Prices fall every year and wash the ground away.'
      : (end ? `This owner gives up in year ${end.t}. ` : length < AFTER ? 'The bust ends before the house sinks past the limit, so this owner keeps it. ' : 'This owner pays the loan down fast enough to stay above the limit. ') +
        (left ? `In a bust of ${span(length)}, ${left} of the seven owners give${left > 1 ? '' : 's'} up, those with the smallest down payments first.` : `A bust of ${span(length)} is too short to push out any of the seven.`);
    if (!W) return;
    const BASE = 206, ROWS = 268, ROW = 25, bottom = ROWS + ROW * DOWN.length, step = W / (AFTER - BEFORE + 1);
    const x = t => (t - BEFORE + 0.5) * step, y = v => 56 + (41 - v) * 2.75, bust = x(0.5), over = x(length + 0.5), cut = y(years[1].cutoff);
    const k = Math.min(years.length - 2, Math.max(0, Math.floor(until)));
    const here = years[k].equity + (years[k + 1].equity - years[k].equity) * Math.min(1, until - years[k].t);
    const path = [`${x(0) - 17},${y(years[0].equity)}`].concat(years.filter(p => p.t <= until).map(p => `${x(p.t)},${y(p.equity)}`), `${x(until)},${y(here)}`, `${Math.min(W, x(until) + 17)},${y(here)}`);
    // The ground: the owner's share, cut off at the surface of the water.
    const ground = `<clipPath id="dry"><rect width="${W}" height="${y(0)}"/></clipPath><path clip-path="url(#dry)" d="M${x(0) - 17} ${BASE}L${path.join('L')}V${BASE}Z" fill="var(--mint)"/>`;
    const rows = owners.map(({ down, end }, n) => {
      const top = ROWS + n * ROW, mid = top + ROW / 2, stop = Math.min(now, end ? end.t : AFTER), out = end && now >= end.t, on = down === chosenDown, late = end && end.t > (W > 420 ? 10 : 9);
      const edge = out ? x(end.t) : Math.min(W, x(stop) + step / 2);
      return (on ? `<rect y="${top + 1}" width="${W}" height="${ROW - 2}" fill="var(--leaf)" fill-opacity=".55"/>` : '') +
        text(4, mid + 5, W > 420 ? `${down}% down` : `${down}%`, on ? 'class="strong"' : '') +
        (edge > bust ? `<rect x="${bust}" y="${mid - 4}" width="${edge - bust - (out && late ? 66 : 0)}" height="8" fill="var(--${out ? 'rose' : 'green'})"/>` : '') +
        (out ? `<rect x="${edge - 5}" y="${mid - 9}" width="5" height="18" fill="var(--crimson)"/>` +
          (!late ? text(edge + 6, mid + 5, `Year ${end.t}`, 'class="strong"') : text(edge - 12, mid + 5, `Year ${end.t}`, 'text-anchor="end" class="strong"')) : '');
    }).join('');
    svg.innerHTML = `<rect x="${bust}" y="22" width="${over - bust}" height="${bottom - 22}" fill="var(--rose)" fill-opacity=".2"/>` +
      text(bust + 5, 15, `Housing bust, ${span(length)}`) + sea(y(0), W, BASE) + ground +
      `<path d="M${bust} ${BASE}V${cut}H${over}V${BASE}" fill="none" stroke="var(--crimson)" stroke-width="2.5" stroke-dasharray="6 4"/>` +
      text((length > 2 ? bust : over) + 7, cut + 19, W > 420 && length > 3 ? 'Limit in the bust' : 'Limit', 'class="strong"') +
      (W > 420 ? text(4, BASE - 8, 'Limit: 86 below', 'class="small"') : '') +
      house(Math.min(W - 18, x(until)), y(here) - 32, 30, 32, gone ? 'crimson' : 'green', !gone) +
      [0, 4, 8, 12].filter(t => !gone || Math.abs(t - end.t) > 2).map(t => text(t === AFTER ? W : x(t), BASE + 18, t ? `Year ${t}` : 'Today', `text-anchor="${t === AFTER ? 'end' : 'middle'}" class="quiet"`)).join('') +
      (gone ? `<rect x="${Math.min(W - 60, x(end.t) - 30)}" y="${BASE + 2}" width="60" height="22" fill="var(--crimson)"/>` + text(Math.min(W - 30, x(end.t)), BASE + 18, `Year ${end.t}`, 'text-anchor="middle" class="strong light"') : '') +
      (W > 420 ? text(4, ROWS - 12, 'Seven owners in the same bust. Green: keeps the house.', 'class="strong"') : text(4, ROWS - 12, 'By down payment. Green: stays.', 'class="strong"')) + rows;
  };
  onInput('timing-lab', () => drawTiming());
  new ResizeObserver(() => drawTiming()).observe($('timing'));
  onPlay('play-years', 'timing-lab', t => {
    drawTiming(Math.min(AFTER, t * 2));
    return t < AFTER / 2;
  });

  // 3. One ratio for refinancing and default (Proposition 4.4).
  const drawGates = () => {
    const drop = +$('drop').value, ratios = LOANS.map(loan => loan / (1 - drop / 100)), svg = $('gates'), W = svg.clientWidth, H = svg.clientHeight;
    const zone = v => v <= REFINANCE ? 0 : v <= NECESSARY ? 1 : 2, count = [0, 1, 2].map(z => ratios.filter(v => zone(v) === z).length);
    $('drop-out').textContent = `${drop}%`;
    $('gates-count').innerHTML = [['green', 'can refinance without cash'], ['mint', 'stuck with the old rate'], ['crimson', 'may default']].map(([color, what], z) =>
      `<p style="--z:var(--${color})"><b>${count[z]}</b> ${what}</p>`).join('');
    if (!W) return;
    // The loans stay where they are, and the value of the house is a ceiling that comes down on them.
    const value = 100 - drop, left = W > 420 ? 112 : 92, base = H - 26, column = (W - left) / 100, y = v => base - v / 100 * (base - 52);
    svg.innerHTML = LOANS.map((loan, n) => `<rect x="${left + n * column}" y="${y(loan)}" width="${column * 0.8}" height="${base - y(loan)}" fill="var(--${['green', 'mint', 'crimson'][zone(ratios[n])]})"/>`).join('') +
      (drop > 4 ? `<line x1="${left}" x2="${W}" y1="${y(100) - 2}" y2="${y(100) - 2}" stroke="var(--meta)" stroke-dasharray="4 4"/>` + text(W, y(100) - 9, 'House value before: 100', 'text-anchor="end" class="quiet"') : '') +
      `<rect y="${y(value) - 5}" width="${W}" height="5" fill="var(--pine)"/>` + house(28, y(value) - 47, 40, 42, 'leaf', true) + text(56, y(value) - 12, value, 'class="strong"') +
      `<rect x="${left}" y="${y(value * NECESSARY / 100)}" width="${W - left}" height="${y(value * REFINANCE / 100) - y(value * NECESSARY / 100)}" fill="var(--rose)" fill-opacity=".45"/>` +
      text(0, y(value * REFINANCE / 100) + 14, 'Too close:', 'class="strong"') + text(0, y(value * REFINANCE / 100) + 32, 'no refinancing') +
      `<line x2="${W}" y1="${base}" y2="${base}" stroke="var(--ink)"/>` +
      text(left, H - 7, 'Small loans', 'class="quiet"') + text(W, H - 7, 'Large loans', 'text-anchor="end" class="quiet"');
  };
  onInput('gates-lab', drawGates);
  new ResizeObserver(drawGates).observe($('gates'));
  onPlay('play-drop', 'gates-lab', t => {
    $('drop').value = Math.min(40, t * 7);
    drawGates();
    return +$('drop').value < 40;
  });

  // 4. House prices and spending (Proposition 3.3 and Section 5). A seller keeps 1 - kappa of the value.
  const drawDoors = () => {
    const shock = +$('shock').value, svg = $('doors'), W = svg.clientWidth, wide = W > 420;
    $('shock-out').textContent = `${shock}%`;
    if (!W) return;
    const bold = `${middle} class="strong"`, size = wide ? 15 : 13;
    // Coins in rows of five around x, from the top y. The last one may be a part of a coin.
    const pile = (x, y, amount) => Array.from({ length: Math.ceil(amount) }, (_, n) =>
      `<circle cx="${x + (n % 5 - 2) * size}" cy="${y + Math.floor(n / 5) * size}" r="${size * 0.42 * Math.sqrt(Math.min(1, amount - n))}" fill="var(--crimson)"/>`).join('');
    const HOUSE = 28, LOST = 134, CASH = 206, RESULT = 262;
    svg.innerHTML = `<rect y="${CASH - 34}" width="${W}" height="68" fill="var(--leaf)" fill-opacity=".45"/>` +
      text(4, LOST - 18, 'House value lost', 'class="small quiet"') + text(4, CASH - 18, 'Cash lost', 'class="small quiet"') +
      [['Renter', 'leaf', 0, 0, 'spends the same'], ['Owner stays', 'green', 1, 0, 'spends a little less'], ['Owner sells', 'green', 1, 0.95, 'spends less']].map(([who, color, owns, sold, result], n) => {
        const x = W * (n + 0.5) / 3, lost = shock * owns, cash = shock * sold, side = Math.min(W - 9, x + size * 3.4);
        const amount = (v, y) => v ? pile(x, y, v) : text(x, y + 12, 0, bold);
        return text(x, 14, who, bold) + house(x - 10, HOUSE, 52, 62, color, true) + person(x + 34, HOUSE + 62) +
          (sold ? `<rect x="${x - 34}" y="${HOUSE + 34}" width="48" height="19" fill="#fff" stroke="var(--crimson)" stroke-width="2"/>` + text(x - 10, HOUSE + 48, 'SOLD', `${middle} class="strong tiny"`) : '') +
          amount(lost, LOST) + amount(cash, CASH) +
          (sold && shock ? arrow(side, LOST, side, CASH + 8, 'crimson', 3) : '') +
          // A padlock on the way from the house to the cash.
          (owns && !sold && shock ? `<path d="M${side} ${LOST - 4}V${CASH - 52}" stroke="var(--crimson)" stroke-width="3"/><path d="M${side - 6} ${CASH - 38}v-5a6 6 0 0 1 12 0v5" fill="none" stroke="var(--pine)" stroke-width="3"/><rect x="${side - 10}" y="${CASH - 39}" width="20" height="16" rx="2" fill="var(--pine)"/>` : '') +
          (shock ? wide ? text(x, RESULT, result, middle) : result.replace(' a little', ' a little|').replace(/^spends (?!a)/, 'spends|').split('|').map((part, k) => text(x, RESULT + k * 17, part.trim(), middle)).join('') : text(x, RESULT, 'no change', middle));
      }).join('');
    const bars = $('spending'), w = bars.clientWidth, step = Math.min(14, w / 37);
    bars.innerHTML = [[1.4, 'in the model', 'green'], [3.6, 'by the rule of thumb', 'rose']].map(([each, label, color], n) => {
      const cut = Math.round(each * shock), y = n * 46 + 16;
      return text(0, y, `<tspan class="strong">${cut}</tspan> ${label}`) + Array.from({ length: cut }, (_, k) => `<circle cx="${(k + 0.5) * step}" cy="${y + 14}" r="${step * 0.42}" fill="var(--${color})"/>`).join('');
    }).join('');
  };
  onInput('doors-lab', drawDoors);
  new ResizeObserver(drawDoors).observe($('doors'));
  onPlay('play-shock', 'doors-lab', t => {
    $('shock').value = Math.min(10, t * 3);
    drawDoors();
    return +$('shock').value < 10;
  });

  // ----- Regime switching -----
  const { RETURNS, REGIME } = MARKET; // assets/js/market.js
  const NAMES = { 1: 'Near-zero rates', 2: 'Ordinary expansion', 3: 'Turbulence' };
  const COLORS = { 1: 'mint', 2: 'green', 3: 'crimson' };
  const NEXT = { 1: [0.883, 0.052, 0.065], 2: [0.033, 0.958, 0.009], 3: [0.103, 0.023, 0.873] }; // Table 7
  // Averages from Table 5, long-run shares from Table 7, warning probabilities from Section 4.5.
  const READING = {
    1: 'Stocks gain 1.84% in an average month, while the one-year Treasury yield stays near zero. This is about three months in ten.',
    2: 'Stocks gain 0.82% in an average month, with a one-year Treasury yield of 2.78%. This is about half of all months.',
    3: 'Stocks lose 1.45% in an average month and swing almost twice as much as in the other regimes. This is about one month in five. The model sees turbulence once it starts, but one month earlier it never gave it more than a 9% chance.',
  };
  const EPISODES = [[2008.3, '2007–09'], [2020.2, '2020'], [2022.4, '2021–23']];
  const T = RETURNS.length;
  const drawMonths = () => {
    const r = chosen('regime'), svg = $('months'), W = svg.clientWidth, H = svg.clientHeight, up = 20, down = 22;
    if (!W) return;
    const y = v => up + (12 - v) / 31 * (H - up - down), step = W / T;
    const x = year => (year - 2006 - 1 / 12) * 12 * step;
    svg.innerHTML = RETURNS.map((v, t) =>
      `<rect x="${t * step}" y="${y(Math.max(v, 0))}" width="${step * 0.8}" height="${Math.max(1, Math.abs(y(v) - y(0)))}" fill="var(--${REGIME[t] === r ? COLORS[r] : 'rule'})"/>`).join('') +
      [2010, 2015, 2020, 2025].map(year => text(x(year), H - 5, year, 'text-anchor="middle" class="quiet"')).join('') +
      (r === '3' ? EPISODES.map(([year, name], i) => W > 480 || i !== 1 ? text(x(year), 13, name, 'text-anchor="middle" class="strong"') : '').join('') : '');
  };
  const drawSpread = () => {
    const r = chosen('regime'), svg = $('spread'), W = svg.clientWidth, H = svg.clientHeight, down = 24;
    if (!W) return;
    const FROM = -20, BIN = 2, COUNT = 17, column = W / COUNT;
    const bins = Array.from({ length: COUNT }, () => 0);
    RETURNS.forEach((v, t) => { if (REGIME[t] === r) bins[Math.floor((v - FROM) / BIN)]++; });
    const size = Math.min(column * 0.9, (H - down) / Math.max(12, ...bins));
    svg.innerHTML = bins.map((n, b) => Array.from({ length: n }, (_, i) =>
      `<circle cx="${(b + 0.5) * column}" cy="${H - down - (i + 0.5) * size}" r="${size * 0.42}" fill="var(--${COLORS[r]})"/>`).join('')).join('') +
      `<line x1="0" x2="${W}" y1="${H - down}" y2="${H - down}" stroke="var(--rule)"/>` +
      `<line x1="${-FROM / BIN * column}" x2="${-FROM / BIN * column}" y1="0" y2="${H - down}" stroke="var(--ink)" stroke-dasharray="3 3"/>` +
      [-20, -10, 0, 10].map(v => text((v - FROM) / BIN * column, H - 6, (v < 0 ? '−' : v ? '+' : '') + Math.abs(v) + '%', `text-anchor="${v === FROM ? 'start' : 'middle'}" class="quiet"`)).join('');
  };
  const drawChain = () => {
    const r = chosen('regime'), svg = $('chain'), W = svg.clientWidth;
    if (!W) return;
    const RADIUS = 37, mid = W / 2, reach = Math.min(105, mid - RADIUS - 2);
    const at = { 1: [mid - reach, 62], 2: [mid + reach, 62], 3: [mid, 208] };
    const edge = (from, to) => {
      const [x1, y1] = at[from], [x2, y2] = at[to], length = Math.hypot(x2 - x1, y2 - y1);
      const ux = (x2 - x1) / length, uy = (y2 - y1) / length, on = from === +r, gap = RADIUS + 4, side = 9;
      const ox = uy * side, oy = -ux * side, p = NEXT[from][to - 1];
      return arrow(x1 + ux * gap + ox, y1 + uy * gap + oy, x2 - ux * gap + ox, y2 - uy * gap + oy, on ? COLORS[from] : 'rule', on ? 3 : 1.5) +
        (on ? text((x1 + x2) / 2 + uy * 27, (y1 + y2) / 2 - ux * 22 + 5, Math.round(p * 100) + '%', 'text-anchor="middle" class="strong"') : '');
    };
    svg.innerHTML = [1, 2, 3].flatMap(from => [1, 2, 3].filter(to => to !== from).map(to => edge(from, to))).join('') +
      [1, 2, 3].map(n => {
        const [x, y] = at[n], on = n === +r;
        return `<circle cx="${x}" cy="${y}" r="${RADIUS}" fill="${on ? `var(--${COLORS[n]})` : '#fff'}" stroke="var(--${COLORS[n]})" stroke-width="3"/>` +
          text(x, y + 2, Math.round(NEXT[n][n - 1] * 100) + '%', `text-anchor="middle" class="strong${on && n > 1 ? ' light' : ''}"`) +
          text(x, y + 17, 'stays', `text-anchor="middle" class="small${on && n > 1 ? ' light' : ''}"`) +
          text(n === 1 ? x - RADIUS : n === 2 ? x + RADIUS : x, n === 3 ? y + RADIUS + 18 : y - RADIUS - 9, NAMES[n], `text-anchor="${n === 1 ? 'start' : n === 2 ? 'end' : 'middle'}"`);
      }).join('');
  };
  const drawRegime = () => {
    const r = chosen('regime');
    $('regime-reading').textContent = READING[r];
    drawMonths();
    drawSpread();
    drawChain();
  };
  // The method: hidden regimes above, data below. The odds of turbulence are an illustration.
  // In the last month the smoother has nothing to add, so it keeps the odds of the filter.
  const METHOD = {
    filter: [[0.05, 0.3, 0.85, 0.9, 0.2], 'The Hamilton filter reads the data forward, one month at a time, and updates the odds of each regime. It knows only the data so far, so it can be late.'],
    smoother: [[0.03, 0.75, 0.95, 0.88, 0.2], 'The Kim smoother goes back from the last month. With the whole sample in hand, it corrects the odds of every earlier month.'],
    em: [[0.02, 0.9, 0.98, 0.95, 0.1], 'The EM algorithm uses these odds to re-estimate what each regime looks like, then filters and smooths again. It repeats until the fit stops improving.'],
  };
  const drawMethod = (odds = METHOD[chosen('method')][0]) => {
    const step = chosen('method'), reading = METHOD[step][1], svg = $('method'), W = svg.clientWidth;
    if ($('method-reading').textContent !== reading) $('method-reading').textContent = reading;
    if (!W) return;
    const column = W / 5, r = Math.min(23, column * 0.33), top = 60, low = 138;
    const pie = (x, share) => {
      if (share === null) return `<circle cx="${x}" cy="${top}" r="${r}" fill="none" stroke="var(--pine)" stroke-width="2" stroke-dasharray="4 3"/>` + text(x, top + 5, '?', 'text-anchor="middle" class="strong"');
      const a = share * 2 * Math.PI;
      return `<circle cx="${x}" cy="${top}" r="${r}" fill="var(--sage)"/>` +
        `<path d="M${x} ${top}V${top - r}A${r} ${r} 0 ${share > 0.5 ? 1 : 0} 1 ${x + r * Math.sin(a)} ${top - r * Math.cos(a)}Z" fill="var(--crimson)"/>` +
        `<circle cx="${x}" cy="${top}" r="${r}" fill="none" stroke="var(--pine)" stroke-width="2" stroke-dasharray="4 3"/>`;
    };
    const HEIGHTS = [[14, 20, 12], [8, 18, 14], [22, 9, 20], [18, 7, 22], [12, 8, 12]];
    svg.innerHTML = odds.map((share, i) => {
      const x = column * (i + 0.5);
      return pie(x, share) + arrow(x, top + r + 3, x, low - 27, 'pine', 1.5) +
        `<rect x="${x - 20}" y="${low - 24}" width="40" height="32" fill="var(--paper)" stroke="var(--rule)"/>` +
        HEIGHTS[i].map((h, k) => `<rect x="${x - 14 + k * 10}" y="${low + 4 - h}" width="8" height="${h}" fill="var(--${['pine', 'green', 'mint'][k]})"/>`).join('') +
        text(x, low + 26, 'Month ' + (i + 1), 'text-anchor="middle" class="small"') +
        (i === 4 ? '' : step === 'smoother' ? arrow(x + column - r - 4, top, x + r + 4, top, 'crimson', 3) : arrow(x + r + 4, top, x + column - r - 4, top, step === 'filter' ? 'crimson' : 'pine', step === 'filter' ? 3 : 1.5));
    }).join('') +
      (step === 'em' ? arrow(column * 4.5, top - r - 4, column * 0.5, top - r - 4, 'crimson', 3, 40 / (4 * column)) : '') +
      text(0, 14, step === 'em' ? 'Repeat' : 'Hidden regime: odds of turbulence in red', 'class="strong"') + text(0, low + 48, `Data we see: ${W > 340 ? 'stock ' : ''}return, ${W > 340 ? 'Treasury ' : ''}yield, inflation`, 'class="strong"');
  };
  onInput('regime-lab', drawRegime);
  onInput('method-lab', () => drawMethod());
  new ResizeObserver(() => drawMethod()).observe($('method'));
  // The filter learns the months forward, the smoother corrects them backward, and EM sharpens them all.
  onPlay('play-method', 'method-lab', t => {
    const [filter, smoother, em] = ['filter', 'smoother', 'em'].map(name => METHOD[name][0]), k = Math.floor(t / 0.7);
    choose('method', k < 7 ? 'filter' : k < 14 ? 'smoother' : 'em');
    drawMethod(filter.map((odds, i) => k < 7 ? (i < k ? odds : null) : k < 14 ? (i > 11 - k ? smoother[i] : odds) :
      smoother[i] + (em[i] - smoother[i]) * Math.min(1, (t - 9.8) / 2.5)));
    return t < 12.3;
  });
  new ResizeObserver(drawChain).observe($('chain'));
  new ResizeObserver(drawMonths).observe($('months'));
  new ResizeObserver(drawSpread).observe($('spread'));

  // A simulated path of the estimated chain, 20 years to a row.
  const LONG_RUN = [0.311, 0.496, 0.193], MONTHS = 1200, ROW = 240; // Table 7
  let path = [], shown = MONTHS;
  const newPath = () => {
    path = [2];
    while (path.length < MONTHS) {
      const [stay1, stay2] = NEXT[path[path.length - 1]], u = Math.random();
      path.push(u < stay1 ? 1 : u < stay1 + stay2 ? 2 : 3);
    }
  };
  const drawWalk = () => {
    const svg = $('walk'), W = svg.clientWidth, H = svg.clientHeight / 5, step = W / ROW, seen = path.slice(0, shown);
    if (!W) return;
    let out = '';
    for (let t = 0; t < shown;) {
      let end = t + 1;
      while (end < shown && end % ROW && path[end] === path[t]) end++;
      out += `<rect x="${t % ROW * step}" y="${Math.floor(t / ROW) * H}" width="${(end - t) * step + 0.2}" height="${H - 4}" fill="var(--${COLORS[path[t]]})"/>`;
      t = end;
    }
    svg.innerHTML = out;
    $('shares').innerHTML = [1, 2, 3].map(n => `<p style="--z:var(--${COLORS[n]})"><b>${Math.round(seen.filter(r => r === n).length / shown * 100)}%</b> ${NAMES[n]}<span>long run ${Math.round(LONG_RUN[n - 1] * 100)}%</span></p>`).join('');
  };
  newPath();
  new ResizeObserver(drawWalk).observe($('walk'));
  onPlay('run', 'regime-lab', t => {
    if (shown === MONTHS) newPath();
    shown = Math.min(MONTHS, Math.max(1, Math.round(t * 250)));
    drawWalk();
    return shown < MONTHS;
  });

  // How the model is built, in five pictures. The third, the method, is drawn above.
  const SHORT = { 1: 'Near-zero', 2: 'Ordinary', 3: 'Turbulence' };
  const NUMBERS = [1, 2, 3], bold2 = `${middle} class="strong"`;
  // One step of the chain: the odds of each regime a month later, P transposed times the odds (Lemma 2.1).
  const ROWS = NUMBERS.map(n => { const sum = NEXT[n].reduce((a, b) => a + b); return NEXT[n].map(p => p / sum); });
  const month = odds => [0, 1, 2].map(j => odds.reduce((sum, share, i) => sum + share * ROWS[i][j], 0));

  // 1. The chain and its forecast (Lemma 2.1, Proposition 2.1, Table 7).
  const drawJump = () => {
    const start = +chosen('start'), ahead = Math.round($('ahead').value), LAST = 60;
    const paths = [[0, 1, 2].map(j => +(j === start - 1))];
    while (paths.length <= LAST) paths.push(month(paths[paths.length - 1]));
    $('ahead-out').textContent = ahead;
    $('fan-shares').innerHTML = NUMBERS.map(n => `<p style="--z:var(--${COLORS[n]})"><b>${Math.round(paths[ahead][n - 1] * 100)}%</b> <i>${SHORT[n]}</i><span>long run ${Math.round(LONG_RUN[n - 1] * 100)}%</span></p>`).join('');
    const table = $('table'), W = table.clientWidth, fan = $('fan'), H = fan.clientHeight;
    if (!W) return;
    const left = W > 420 ? 150 : 96, cell = (W - left) / 3, bold = `${middle} class="strong"`;
    table.innerHTML = text(0, 14, 'This month', 'class="quiet"') + text(W, 14, 'Next month', 'text-anchor="end" class="quiet"') +
      NUMBERS.map(n => text(left + cell * (n - 0.5), 34, SHORT[n], W > 300 ? middle : `${middle} class="tiny"`)).join('') +
      NUMBERS.map(from => {
        const y = 44 + (from - 1) * 38;
        return `<rect y="${y + 4}" width="6" height="26" fill="var(--${COLORS[from]})"/>` + text(14, y + 22, W > 420 && from < 3 ? NAMES[from].replace(' expansion', '') : SHORT[from], from === start ? 'class="strong"' : '') +
          NUMBERS.map(to => {
            const p = NEXT[from][to - 1], x = left + cell * (to - 1);
            return `<rect x="${x + 1}" y="${y}" width="${cell - 2}" height="34" fill="var(--${COLORS[to]})" fill-opacity="${0.12 + 0.88 * p}"/>` + text(x + cell / 2, y + 22, Math.round(p * 100) + '%', p > 0.5 && to > 1 ? `${middle} class="strong light"` : bold);
          }).join('') + (from === start ? `<rect x="${left}" y="${y - 1}" width="${cell * 3}" height="36" fill="none" stroke="var(--ink)" stroke-width="2"/>` : '');
      }).join('');
    // Shares of the three regimes, stacked, with the future after the chosen month in pale.
    const base = H - 24, x = t => t / LAST * W, y = v => 4 + (1 - v) * (base - 4);
    const layer = (n, from, to) => {
      const below = p => p.slice(n).reduce((a, b) => a + b, 0), slice = paths.map((p, t) => [t, p]).slice(from, to + 1);
      return `<path d="M${slice.map(([t, p]) => `${x(t)} ${y(below(p) + p[n - 1])}`).join('L')}L${[...slice].reverse().map(([t, p]) => `${x(t)} ${y(below(p))}`).join('L')}Z" fill="var(--${COLORS[n]})"/>`;
    };
    fan.innerHTML = `<g fill-opacity=".3">${NUMBERS.map(n => layer(n, ahead, LAST)).join('')}</g>` + NUMBERS.map(n => layer(n, 0, ahead)).join('') +
      `<line x1="${x(ahead)}" x2="${x(ahead)}" y1="0" y2="${base}" stroke="var(--ink)" stroke-width="2"/>` +
      [0, 12, 24, 36, 48, 60].map(t => text(x(t), H - 6, t ? (W > 420 ? `${t} months` : t) : 'Now', `text-anchor="${t === 0 ? 'start' : t === LAST ? 'end' : 'middle'}" class="quiet"`)).join('');
  };
  onInput('jump-lab', drawJump);
  new ResizeObserver(drawJump).observe($('fan'));
  onPlay('play-ahead', 'jump-lab', t => {
    $('ahead').value = Math.min(60, t * 10);
    drawJump();
    return +$('ahead').value < 60;
  });

  // 2. One step of the Hamilton filter (Lemma 3.1, Propositions 3.2 and 3.3), for stock returns alone.
  const MEAN = [1.838, 0.82, -1.45], SPREAD = [3.437, 3.458, 6.536]; // Table 5
  const density = (z, j, spread = SPREAD) => Math.exp(-0.5 * ((z - MEAN[j]) / spread[j]) ** 2) / spread[j] / Math.sqrt(2 * Math.PI);
  const see = (z, before, spread) => {
    const joint = before.map((odds, j) => odds * density(z, j, spread)), likelihood = joint[0] + joint[1] + joint[2];
    return { likelihood, after: joint.map(v => v / likelihood) };
  };
  const signed = v => (v < 0 ? '−' : v > 0 ? '+' : '') + Math.abs(v) + '%';
  const odds = share => share < 0.01 ? 'under 1%' : share > 0.99 ? 'over 99%' : Math.round(share * 100) + '%';
  const drawOdds = () => {
    const z = Math.round($('seen').value), before = ROWS[chosen('last') - 1], { after } = see(z, before), svg = $('bells'), W = svg.clientWidth;
    $('seen-out').textContent = signed(z);
    $('odds-reading').textContent = (odds(before[2]) === odds(after[2]) ? `The odds of turbulence stay ${/^\d/.test(odds(after[2])) ? 'at ' : ''}${odds(after[2])}. ` : `The odds of turbulence go from ${odds(before[2])} to ${odds(after[2])}. `) +
      (density(z, 2) > 8 * density(z, 1) ? 'A return like this is rare in calm times, but not in turbulence.' : density(z, 2) > 1.4 * density(z, 1) ? 'A return like this fits turbulence a little better.' : density(z, 2) < density(z, 1) / 1.4 ? 'A return like this fits calm times better.' : 'A return like this says little about the regime.');
    if (!W) return;
    const FROM = -22, TO = 14, base = 170, x = v => (v - FROM) / (TO - FROM) * W, y = v => base - v / 0.125 * (base - 26);
    const curve = j => Array.from({ length: 73 }, (_, k) => FROM + k / 2).map(v => `${x(v)},${y(density(v, j))}`).join(' ');
    const bar = (top, label, shares) => {
      let from = 0;
      return text(0, top - 7, label, 'class="strong"') + shares.map((share, j) => { const at = from; from += share * W; return `<rect x="${at}" y="${top}" width="${share * W}" height="24" fill="var(--${COLORS[j + 1]})"/>` + (share * W > 44 ? text(at + share * W / 2, top + 17, Math.round(share * 100) + '%', `${middle} class="strong${j ? ' light' : ''}"`) : ''); }).join('');
    };
    svg.innerHTML = [2, 0, 1].map(j => `<polygon points="${x(FROM)},${base} ${curve(j)} ${x(TO)},${base}" fill="var(--${COLORS[j + 1]})" fill-opacity=".22"/><polyline points="${curve(j)}" fill="none" stroke="var(--${COLORS[j + 1]})" stroke-width="2.5"/>`).join('') +
      `<line x1="${x(z)}" x2="${x(z)}" y1="22" y2="${base}" stroke="var(--ink)" stroke-width="2"/>` + [0, 1, 2].map(j => `<circle cx="${x(z)}" cy="${y(density(z, j))}" r="5" fill="var(--${COLORS[j + 1]})" stroke="var(--ink)"/>`).join('') +
      text(Math.min(W - 50, Math.max(50, x(z))), 14, 'What we see', bold2) + text(4, y(0.024), 'Turbulence') + text(x(5.6), y(0.09), W > 420 ? 'Calm regimes' : 'Calm') +
      `<line x2="${W}" y1="${base}" y2="${base}" stroke="var(--ink)"/>` + [-20, -10, 0, 10].map(v => text(Math.max(19, x(v)), base + 17, signed(v), `${middle} class="quiet"`)).join('') +
      bar(222, 'Odds before the month', before) + bar(278, 'Odds after the month', after);
  };
  onInput('odds-lab', drawOdds);
  new ResizeObserver(drawOdds).observe($('bells'));
  onPlay('play-seen', 'odds-lab', t => {
    $('seen').value = Math.max(-20, 4 - t * 5);
    drawOdds();
    return +$('seen').value > -20;
  });

  // 3. The log-likelihood of all months (Corollary 3.2), as a function of one parameter.
  const filterAll = wild => {
    const spread = [SPREAD[0], SPREAD[1], wild], turbulent = [];
    let before = LONG_RUN, fit = 0;
    for (const z of RETURNS) {
      const { likelihood, after } = see(z, before, spread);
      fit += Math.log(likelihood);
      turbulent.push(after[2]);
      before = month(after);
    }
    return { fit, turbulent };
  };
  const GUESSES = Array.from({ length: 121 }, (_, k) => 2 + k / 10), FITS = GUESSES.map(guess => filterAll(guess).fit);
  const TOP_FIT = Math.max(...FITS), BEST = GUESSES[FITS.indexOf(TOP_FIT)];
  const drawDial = () => {
    const guess = +$('dial').value, { fit, turbulent } = filterAll(guess), history = $('history'), W = history.clientWidth, H = history.clientHeight;
    $('dial-out').textContent = `${guess.toFixed(1)}% a month`;
    $('dial-reading').textContent = Math.abs(guess - BEST) < 0.35 ? `The top of the hill: at ${BEST.toFixed(1)}% this history is most likely. The full model, with all three series, puts it at 6.5%.`
      : guess < BEST ? 'Too calm. Large crashes come as a shock, so the history looks unlikely. Turn it up.' : 'Too wild. Most turbulent months are milder than this, so the fit gets worse. Turn it down.';
    if (!W) return;
    const step = W / T, y = v => 6 + (12 - v) / 31 * (H - 12);
    history.innerHTML = RETURNS.map((v, t) => {
      const shape = `x="${t * step}" y="${y(Math.max(v, 0))}" width="${step * 0.8}" height="${Math.max(1, Math.abs(y(v) - y(0)))}"`;
      return `<rect ${shape} fill="var(--rule)"/>` + (turbulent[t] > 0.05 ? `<rect ${shape} fill="var(--crimson)" fill-opacity="${turbulent[t].toFixed(2)}"/>` : '');
    }).join('');
    const hill = $('hill'), h = hill.clientHeight, base = h - 24, x = v => (v - 2) / 12 * W, LOW = Math.min(...FITS) - 2, up = v => base - (v - LOW) / (TOP_FIT - LOW) * (base - 34);
    const line = GUESSES.map((v, k) => `${x(v)},${up(FITS[k])}`).join(' ');
    hill.innerHTML = `<polygon points="0,${base} ${line} ${W},${base}" fill="var(--leaf)"/><polyline points="${line}" fill="none" stroke="var(--green)" stroke-width="2.5"/>` +
      `<line x1="${x(BEST)}" x2="${x(BEST)}" y1="${up(TOP_FIT)}" y2="${base}" stroke="var(--green)" stroke-dasharray="4 4"/>` + text(x(BEST), up(TOP_FIT) - 16, `Best guess: ${BEST.toFixed(1)}%`, bold2) +
      `<circle cx="${x(guess)}" cy="${up(fit)}" r="8" fill="var(--crimson)" stroke="#fff" stroke-width="2"/><line x2="${W}" y1="${base}" y2="${base}" stroke="var(--ink)"/>` +
      [2, 5, 8, 11, 14].map(v => text(x(v), h - 6, v + '%', `text-anchor="${v === 2 ? 'start' : v === 14 ? 'end' : 'middle'}" class="quiet"`)).join('');
  };
  onInput('dial-lab', drawDial);
  new ResizeObserver(drawDial).observe($('hill'));
  // The search overshoots a little and comes back to the top.
  onPlay('play-dial', 'dial-lab', t => {
    const share = Math.min(1, t / 5);
    $('dial').value = BEST + (2 - BEST) * Math.exp(-4 * share) * Math.cos(7 * share) * (1 - share);
    drawDial();
    return share < 1;
  });

  // 4. Many local maxima (Section 4.2, Table 3). Heights above 426 are the paper's, the rest is an illustration.
  const HILLS = [422.5, 428.44, 424, 426.34, 428.8, 423.2, 427.76, 421.8, 429.3, 425, 431.55, 431.09, 424.4, 428.94, 422.6, 428.33, 425.4, 428.72, 423, 428.58, 421.5];
  const FEW = 426.34, HIGHEST = 431.55, LANDSCAPE = Array.from({ length: 421 }, (_, k) => {
    const at = k / 420 * HILLS.length - 0.5;
    return Math.max(417, ...HILLS.map((height, n) => height - 14 * Math.abs(at - n) ** 1.7));
  });
  const climbTo = k => { while (LANDSCAPE[k + 1] > LANDSCAPE[k]) k++; while (LANDSCAPE[k - 1] > LANDSCAPE[k]) k--; return k; };
  // Few runs miss every peak above the best of 100, and many runs find them all.
  const CLIMBERS = Array.from({ length: 84 }, (_, n) => { const from = Math.round((n + 0.5 + 0.3 * Math.sin(n * 7)) * 5); return { from, to: climbTo(from) }; });
  const climbers = runs => runs === 'many' ? CLIMBERS : CLIMBERS.filter(({ to }, n) => LANDSCAPE[to] < FEW + 0.1 && n % 2);
  const drawPeaks = (share = 1) => {
    const runs = chosen('runs'), svg = $('peaks'), W = svg.clientWidth, H = svg.clientHeight, goal = runs === 'many' ? HIGHEST : FEW;
    $('peaks-reading').textContent = runs === 'many' ? 'The highest of 1,804 peaks is 431.6. Only 59 of the 500,000 runs reach it, about one in 8,500.' : 'The best of 100 runs stops at 426.3. It looks like the top, but 16 peaks are higher.';
    if (!W) return;
    const x = k => k / 420 * W, y = v => 34 + (432 - v) / 15.5 * (H - 40), peak = HILLS.indexOf(goal), flag = (peak + 0.5) / HILLS.length * W;
    svg.innerHTML = `<path d="M0 ${H}L${LANDSCAPE.map((v, k) => `${x(k)} ${y(v)}`).join('L')}L${W} ${H}Z" fill="var(--leaf)" stroke="var(--green)" stroke-width="1.5"/>` +
      climbers(runs).map(({ from, to }) => { const k = Math.round(from + (to - from) * share); return `<circle cx="${x(k)}" cy="${y(LANDSCAPE[k]) - 4}" r="4" fill="var(--${share === 1 && Math.abs(LANDSCAPE[to] - goal) < 0.2 ? 'crimson' : 'pine'})"/>`; }).join('') +
      `<path d="M${W - 9} ${H}L${W - 6} 0L${W - 3} ${H}Z" fill="var(--rose)"/>` + text(W - 13, 19, 'False peak', 'text-anchor="end" class="quiet"') +
      (share === 1 ? `<path d="M${flag} ${y(goal) - 4}V6l18 7l-18 7" fill="var(--crimson)" stroke="var(--crimson)" stroke-width="2"/>` + text(flag + (runs === 'many' ? -8 : 24), 19, runs === 'many' ? '431.6' : `Best of 100: 426.3`, `text-anchor="${runs === 'many' ? 'end' : 'start'}" class="strong"`) : '');
  };
  onInput('peaks-lab', () => drawPeaks());
  new ResizeObserver(() => drawPeaks()).observe($('peaks'));
  onPlay('play-peaks', 'peaks-lab', t => {
    const share = Math.min(1, t / 2.5);
    drawPeaks(share * share * (3 - 2 * share));
    return share < 1;
  });

  // ----- Middle income trap -----
  // The household's choice, equations (11) to (13). With x = rho * wage / baseline education, parents add
  // (mu * x - 1) / (1 - mu) times the baseline once x > 1 / mu, and fertility falls from n_L = 1.41 to
  // n_L * (1 - mu) * x / (x - 1). Wages are shown relative to the critical wage at mu = 0.4.
  const FERTILITY = 1.41, MEDIUM = 0.4;
  const added = (wage, mu) => Math.max(0, (mu * wage / MEDIUM - 1) / (1 - mu));
  const children = (wage, mu) => {
    const x = wage / MEDIUM;
    return FERTILITY * (mu * x > 1 ? (1 - mu) * x / (x - 1) : 1);
  };
  const child = (x, feet) => `<g fill="var(--ink)"><circle cx="${x}" cy="${feet - 27}" r="5.5"/>` +
    `<path d="M${x - 6} ${feet - 9}V${feet - 15}a6 5 0 0 1 12 0V${feet - 9}H${x + 4}V${feet}H${x - 4}V${feet - 9}Z"/></g>`;
  const drawTrap = () => {
    const wage = $('wage').value / 100, mu = +chosen('schooling'), critical = MEDIUM / mu;
    const extra = added(wage, mu), kids = Math.round(children(wage, mu) * 10);
    $('wage-out').textContent = `${Math.round(wage * 100)}% of the critical wage under medium schooling`;
    $('trap-reading').textContent = extra > 0
      ? `Ten families have ${kids} children, and each child gets ${extra < 0.05 ? 'a little more than' : (1 + extra).toFixed(1) + ' times'} the basic education. Parents trade more children for more schooling.`
      : `Ten families have ${kids} children, and each child gets only the basic education. The whole budget for children goes to having more of them.`;
    const svg = $('families'), W = svg.clientWidth, H = svg.clientHeight, ground = H - 8, slot = W / 14;
    if (!W) return;
    const book = Math.min(24, slot * 0.8), books = Math.round((1 + extra) * 3);
    svg.innerHTML = `<line x1="0" x2="${W}" y1="${ground}" y2="${ground}" stroke="var(--rule)"/>` +
      Array.from({ length: kids }, (_, k) => {
        const x = slot * (k + 0.5);
        return Array.from({ length: books }, (_, b) =>
          `<rect x="${x - book / 2 + (b % 2 ? 1.5 : 0)}" y="${ground - (b + 1) * 6}" width="${book - 1.5}" height="5" fill="var(--${b < 3 ? 'leaf' : 'green'})"/>`).join('') + child(x, ground - books * 6);
      }).join('');

    const chart = $('invest'), w = chart.clientWidth, h = chart.clientHeight, L = 4, R2 = w > 480 ? 136 : 78, base = h - 30;
    const px = v => L + (v - 0.5) / 1.5 * (w - L - R2), py = v => base - v / 3.2 * (base - 16);
    const color = extra > 0 ? 'green' : 'crimson';
    chart.innerHTML = `<rect x="${L}" y="10" width="${px(critical) - L}" height="${base - 10}" fill="var(--rose)" fill-opacity=".2"/>` +
      `<line x1="${L}" x2="${w - R2}" y1="${base}" y2="${base}" stroke="var(--rule)"/>` +
      [[0.3, 'weak'], [0.4, 'medium'], [0.5, 'strong']].map(([m, name]) =>
        `<polyline points="${px(0.5)},${py(0)} ${px(MEDIUM / m)},${py(0)} ${px(2)},${py(added(2, m))}" fill="none" stroke="var(--${m === mu ? 'green' : 'leaf'})" stroke-width="${m === mu ? 4 : 2}"/>` +
        text(w - R2 + 13, py(added(2, m)) + 5, name + (w > 480 ? ' schooling' : ''), m === mu ? 'class="strong"' : 'class="quiet"')).join('') +
      `<line x1="${px(critical)}" x2="${px(critical)}" y1="10" y2="${base}" stroke="var(--ink)" stroke-dasharray="4 4"/>` +
      text(px(critical) + 6, 22, 'Critical wage', '') +
      `<circle cx="${px(wage)}" cy="${py(extra)}" r="8" fill="var(--${color})" stroke="#fff" stroke-width="2"/>` +
      text(L, h - 8, 'Lower wage', 'class="quiet"') + text(w - R2, h - 8, 'Higher wage', 'text-anchor="end" class="quiet"');
  };
  onInput('trap-lab', drawTrap);
  new ResizeObserver(drawTrap).observe($('families'));
  onPlay('play-wage', 'trap-lab', t => {
    $('wage').value = Math.min(200, 50 + t * 22);
    drawTrap();
    return +$('wage').value < 200;
  });

  // ----- China banking (Section 4) -----
  const CHANNELS = {
    regulation: {
      links: [['cfeac', 'cfc'], ['cfc', 'pboc'], ['cfc', 'nfra'], ['cfc', 'mof'], ['pboc', 'big'], ['nfra', 'big'], ['nfra', 'policy']],
      reading: 'Party commissions set the direction, and the government agencies carry it out. The party’s directive comes first, the technical rule second.',
    },
    ownership: {
      links: [['mof', 'big'], ['mof', 'policy'], ['huijin', 'big'], ['huijin', 'policy']],
      reading: 'State bodies hold the shares, so the state votes as an investor on strategy, the board, and capital. After 2008 the banks lent to state firms and local governments, and private firms were crowded out.',
    },
    personnel: {
      links: [['org', 'pboc'], ['org', 'huijin'], ['pboc', 'big'], ['huijin', 'big'], ['huijin', 'policy']],
      reading: 'The Organization Department has the final say on top executives and rotates them between regulators and banks. A career depends on loyalty to the party, not only on profit.',
    },
  };
  const map = $('map');
  const drawMap = (shown = 9) => {
    const { links: all, reading } = CHANNELS[chosen('channel')], links = all.slice(0, shown), box = map.getBoundingClientRect(), on = new Set(links.flat());
    if (!box.width) return;
    const node = name => map.querySelector(`[data-n="${name}"]`);
    map.querySelectorAll('li').forEach(li => li.classList.toggle('on', on.has(li.dataset.n)));
    map.querySelector('svg').innerHTML = links.map(([from, to]) => {
      const a = node(from).getBoundingClientRect(), b = node(to).getBoundingClientRect();
      const side = Math.abs(a.top - b.top) < 5;
      const x1 = side ? a.right - box.left : a.left + a.width / 2 - box.left, y1 = side ? a.top + a.height / 2 - box.top : a.bottom - box.top;
      const x2 = side ? b.left - box.left : b.left + b.width / 2 - box.left, y2 = side ? b.top + b.height / 2 - box.top : b.top - box.top;
      const mid = (y1 + y2) / 2;
      return `<path d="M${x1} ${y1}C${x1} ${mid} ${x2} ${mid} ${x2} ${y2}"/><circle cx="${x2}" cy="${y2}" r="4"/>`;
    }).join('');
    if ($('channel-reading').textContent !== reading) $('channel-reading').textContent = reading;
  };
  onInput('china-lab', () => drawMap());
  new ResizeObserver(() => drawMap()).observe(map);
  // Seven seconds for each channel: its links appear one by one, from the top down.
  onPlay('play-channels', 'china-lab', t => {
    const channel = Math.min(2, Math.floor(t / 7));
    choose('channel', Object.keys(CHANNELS)[channel]);
    drawMap(Math.floor((t - channel * 7) / 0.6) + 1);
    return t < 21;
  });
}
