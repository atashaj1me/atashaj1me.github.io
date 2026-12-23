// The bookshelf of Fulbright courses on the CV page.
(() => {
  const study = document.getElementById('study');
  const books = [...study.querySelectorAll('.books button')];
  const leaves = [...study.querySelectorAll('.plant .leaf')];
  const stem = study.querySelector('.plant path');
  let timer = 0;
  // Opens a book: raises it on the shelf and shows its pages.
  const open = book => {
    books.forEach(b => {
      b.setAttribute('aria-pressed', b === book);
      document.getElementById('book-' + b.dataset.book).hidden = b !== book;
    });
  };
  // Puts the first n books on the shelf. The plant grows one leaf with each.
  const fill = n => {
    books.forEach((b, i) => b.classList.toggle('away', i >= n));
    leaves.forEach((leaf, i) => leaf.classList.toggle('away', i >= n));
    stem.style.transform = `scaleY(${Math.min(1, 0.12 + 0.11 * n)})`;
  };
  const stop = () => { clearTimeout(timer); fill(books.length); };
  books.forEach(b => b.addEventListener('click', () => { stop(); open(b); }));
  document.getElementById('play-study').addEventListener('click', () => {
    clearTimeout(timer);
    let n = 0;
    fill(0);
    const next = () => {
      open(books[n]);
      fill(++n);
      if (n < books.length) timer = setTimeout(next, 1500);
    };
    timer = setTimeout(next, 500);
  });
})();
