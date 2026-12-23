// The homepage bookcase. It is built from the full reading list below it, so edit only that list.
// class="article" marks a paper, which gets a thin spine; data-in names my paper that draws on the work.
// My own papers are the .mine buttons in the page; data-rack is the part of the list they stand in.
(() => {
  const library = document.getElementById('library');
  const desk = library.querySelector('.desk p');
  const SCHOLARS = ['Brunnermeier', 'Campbell', 'Cochrane', 'Hamilton'];
  // Title, place on the research page, co-authors
  const PAPERS = {
    housing: ['A Model of Households’ Housing Choice', 'housing-choice', ''],
    land: ['Land-use Right and the Macroeconomy', 'land-use-right', ''],
    regime: ['An Essay on Regime-Switching Models', 'regime-switching', ', with Nguyen Mai Anh,'],
    china: ['The Political Economy of Contemporary China’s Banking Sector', 'china-banking', ', with Le Thien Ha Ngan,'],
  };
  const COLORS = ['pine', 'mint', 'green', 'leaf', 'green', 'mint', 'pine'], HEIGHTS = [168, 184, 160, 176, 164];
  // "Achdou, Han, and Moll (2022)" becomes "Achdou et al."
  const spine = item => {
    const names = item.textContent.split(' (')[0].replace(/, eds?\.$/, '').split(/, and |, | and /);
    return names.length > 2 ? names[0] + ' et al.' : names.join(' & ');
  };
  const books = [];
  const make = (tag, className, text = '') => Object.assign(document.createElement(tag), { className, textContent: text });

  // One rack for each part of the list, one shelf for each subject.
  document.querySelectorAll('.shelf > section').forEach((part, r) => {
    const rack = make('div', 'rack'), shelves = make('div', 'shelves');
    rack.append(make('h3', '', part.querySelector('h3').textContent), shelves);
    part.querySelectorAll('ul').forEach(list => {
      const subject = list.previousElementSibling, group = make('section', ''), row = make('div', 'spines');
      list.querySelectorAll('li').forEach(item => {
        const name = spine(item), scholar = SCHOLARS.find(s => name.includes(s)), k = books.length;
        const book = make('button', item.className), color = scholar ? 'crimson' : COLORS[k % COLORS.length];
        book.type = 'button';
        book.style.cssText = `--c: var(--${color}); min-height: ${HEIGHTS[k % HEIGHTS.length]}px`;
        book.classList.toggle('light', ['pine', 'green', 'crimson'].includes(color));
        book.setAttribute('aria-label', item.textContent);
        book.append(make('span', '', name), make('b', '', item.textContent.match(/\((\d{4})/)[1])); // the year, at the foot of the spine
        book.addEventListener('click', () => read(book));
        books.push(Object.assign(book, { item, scholar, paper: item.dataset.in }));
        row.append(book);
      });
      // Wide enough for its books and its label, so that the shelves wrap on a phone.
      group.style.flexBasis = Math.max(140, 16 + [...row.children].reduce((sum, b) => sum + (b.className.includes('article') ? 31 : 35), 0)) + 'px';
      group.append(row);
      if (subject) group.append(make('h4', '', subject.textContent));
      shelves.append(group);
    });
    const mine = library.querySelectorAll(`.mine[data-rack="${r}"]`);
    if (mine.length) {
      const group = make('section', 'own'), row = make('div', 'spines');
      row.append(...mine);
      group.append(row, make('h4', '', mine.length > 1 ? 'My papers' : 'My paper'));
      group.style.flexBasis = 16 + 118 * mine.length + 'px';
      shelves.append(group);
    }
    library.querySelector('.racks').append(rack);
  });

  // The last shelf has room to grow.
  library.querySelector('.rack:last-child .spines').insertAdjacentHTML('beforeend', '<svg class="plant" viewBox="0 0 90 240" aria-hidden="true"><path d="M45 200V40" stroke="var(--green)" stroke-width="4"/><path class="leaf" d="M45 176q-12 -20 -38 -18q8 20 38 18z" fill="var(--green)"/><path class="leaf" d="M45 158q12 -20 38 -18q-8 20 -38 18z" fill="var(--mint)"/><path class="leaf" d="M45 140q-12 -20 -38 -18q8 20 38 18z" fill="var(--green)"/><path class="leaf" d="M45 122q12 -20 38 -18q-8 20 -38 18z" fill="var(--mint)"/><path class="leaf" d="M45 104q-12 -20 -38 -18q8 20 38 18z" fill="var(--green)"/><path class="leaf" d="M45 86q12 -20 38 -18q-8 20 -38 18z" fill="var(--mint)"/><path class="leaf" d="M45 68q-12 -20 -38 -18q8 20 38 18z" fill="var(--green)"/><path class="leaf" d="M45 50q12 -20 38 -18q-8 20 -38 18z" fill="var(--mint)"/><path d="M20 198H70L64 240H26Z" fill="var(--crimson)"/><path d="M16 192H74V204H16Z" fill="var(--crimson)"/></svg>');

  const link = key => `<a href="research.html#${PAPERS[key][1]}">${PAPERS[key][0]}</a>`;
  const join = list => list.length > 2 ? list.slice(0, -1).join(', ') + ', and ' + list[list.length - 1] : list.join(' and ');
  const year = book => ` (${book.lastChild.textContent})`;
  const keys = [...library.querySelectorAll('[data-key]')];
  let key = '', last = null;

  // Lays one book on the desk.
  const read = book => {
    last = book;
    books.forEach(b => b.setAttribute('aria-pressed', b === book));
    desk.innerHTML = book.item.innerHTML + (book.paper ? ` <span>Behind my paper ${link(book.paper)}</span>` : '');
  };
  // Brings forward the books of a scholar, or the books that a paper of mine draws on.
  const show = chosen => {
    key = chosen;
    const found = books.filter(b => b.scholar === key || b.paper === key);
    keys.forEach(b => b.setAttribute('aria-pressed', b.dataset.key === key));
    books.forEach(b => {
      b.classList.toggle('back', key !== '' && !found.includes(b));
      b.classList.toggle('up', found.includes(b));
      b.setAttribute('aria-pressed', false);
    });
    desk.innerHTML = PAPERS[key] ? `My paper ${link(key)}${PAPERS[key][2]} draws on ${join(found.map(b => b.firstChild.textContent + year(b)))}.` :
      key ? `${key}: ${join(found.map(b => `<cite>${b.item.querySelector('cite').textContent.split(':')[0]}</cite>` + year(b)))}.` :
      `${books.length} books and papers. The red ones are by the four scholars. Select any to read its title.`;
  };
  // A second click on the same scholar or paper shows all the shelves again.
  keys.forEach(b => b.addEventListener('click', () => show(b.dataset.key === key ? '' : b.dataset.key)));
  document.getElementById('pick').addEventListener('click', () => {
    const from = books.filter(b => b !== last && (!key || b.classList.contains('up')));
    const book = from[Math.floor(Math.random() * from.length)];
    read(book);
    const box = book.getBoundingClientRect();
    if (box.top < 0 || box.bottom > innerHeight - 90) book.scrollIntoView({ block: 'center', behavior: 'smooth' });
  });
  show('');
})();
