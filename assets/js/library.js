// The homepage bookcase. It is built from the full reading list below it, so edit only that list.
// class="article" marks a paper, which gets a thin spine; data-in names my paper that cites the work.
(() => {
  const library = document.getElementById('library');
  const desk = library.querySelector('.desk p');
  const SCHOLARS = ['Brunnermeier', 'Campbell', 'Cochrane', 'Hamilton'];
  const PAPERS = {
    housing: ['A Model of Households’ Housing Choice', 'housing-choice'],
    regime: ['An Essay on Regime-Switching Models', 'regime-switching'],
    china: ['The Political Economy of Contemporary China’s Banking Sector', 'china-banking'],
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
  document.querySelectorAll('.shelf > section').forEach(part => {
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
    library.querySelector('.racks').append(rack);
  });

  // The last shelf has room to grow.
  library.querySelector('.rack:last-child .spines').insertAdjacentHTML('beforeend', '<svg class="plant" viewBox="0 0 90 240" aria-hidden="true"><path d="M45 200V40" stroke="var(--green)" stroke-width="4"/><path class="leaf" d="M45 176q-12 -20 -38 -18q8 20 38 18z" fill="var(--green)"/><path class="leaf" d="M45 158q12 -20 38 -18q-8 20 -38 18z" fill="var(--mint)"/><path class="leaf" d="M45 140q-12 -20 -38 -18q8 20 38 18z" fill="var(--green)"/><path class="leaf" d="M45 122q12 -20 38 -18q-8 20 -38 18z" fill="var(--mint)"/><path class="leaf" d="M45 104q-12 -20 -38 -18q8 20 38 18z" fill="var(--green)"/><path class="leaf" d="M45 86q12 -20 38 -18q-8 20 -38 18z" fill="var(--mint)"/><path class="leaf" d="M45 68q-12 -20 -38 -18q8 20 38 18z" fill="var(--green)"/><path class="leaf" d="M45 50q12 -20 38 -18q-8 20 -38 18z" fill="var(--mint)"/><path d="M20 198H70L64 240H26Z" fill="var(--crimson)"/><path d="M16 192H74V204H16Z" fill="var(--crimson)"/></svg>');

  // Lays one book on the desk.
  const read = book => {
    books.forEach(b => b.setAttribute('aria-pressed', b === book));
    desk.innerHTML = book.item.innerHTML + (book.paper ? ` <span>Cited in <a href="research.html#${PAPERS[book.paper][1]}">${PAPERS[book.paper][0]}</a></span>` : '');
  };
  // Brings forward the books of a scholar, or the books behind a paper.
  const show = () => {
    const key = library.querySelector('input:checked').value, paper = PAPERS[key];
    const found = books.filter(b => !key || b.scholar === key || b.paper === key);
    books.forEach(b => {
      b.classList.toggle('back', !found.includes(b));
      b.classList.toggle('up', key !== '' && found.includes(b));
      b.setAttribute('aria-pressed', false);
    });
    desk.innerHTML = paper ? `${found.length} works on these shelves are cited in <a href="research.html#${paper[1]}">${paper[0]}</a>.` :
      key ? `${found.length} works by ${key} are on these shelves. Select one to read its title.` :
      `${books.length} books and papers. The red ones are by the four scholars. Select any to read its title.`;
    return found;
  };
  library.addEventListener('change', show);
  document.getElementById('pick').addEventListener('click', () => {
    const found = show(), rest = found.filter(b => b.item !== show.last);
    const book = rest[Math.floor(Math.random() * rest.length)];
    show.last = book.item;
    read(book);
    const box = book.getBoundingClientRect();
    if (box.top < 0 || box.bottom > innerHeight - 90) book.scrollIntoView({ block: 'center', behavior: 'smooth' });
  });
  show();
})();
