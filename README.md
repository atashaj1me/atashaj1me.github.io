# atashaj1me.github.io

Personal site for Thang Nguyen. Hand-written HTML + CSS, no build step.
Hosted on GitHub Pages from the `main` branch root.

## Local preview

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy

1. Create repo `atashaj1me.github.io` on GitHub (must match the username exactly).
2. Push the contents of this folder to `main`:
   ```sh
   git init && git add . && git commit -m "init"
   git branch -M main
   git remote add origin git@github.com:atashaj1me/atashaj1me.github.io.git
   git push -u origin main
   ```
3. In repo Settings → Pages: Source = `Deploy from a branch`, Branch = `main` / `/ (root)`.
4. Site lives at <https://atashaj1me.github.io> after ~1 minute.

The `.nojekyll` file disables GitHub's Jekyll preprocessing so files are served as-is.

## File map

```
index.html        introduction, key results, other work, reading list
research.html     abstracts, papers, interactive figures: work in progress + completed
cv.html           HTML CV (+ link to assets/pdf/cv.pdf)
404.html          custom not-found page
assets/css/site.css  the only stylesheet
assets/js/home.js      the scripted charts on the home page
assets/js/research.js  the interactive figures on the research page
assets/js/market.js    monthly returns and regimes, used by both
assets/fonts/     self-hosted fonts (SIL Open Font License)
assets/img/       portrait
assets/pdf/       cv.pdf, paper PDFs, slide decks
```

## Adding research

Paste into `research.html`, in the list under `Work in progress` or `Completed`, and add
its link to the contents at the top of the page. A paper with an interactive figure has its
own `<section class="band paper">` instead, with the script in `assets/js/research.js`.

```html
<li id="paper-slug">
  <div>
    <h3>Title here</h3>
    <p class="by">With Coauthor</p>
    <p>Three to five line abstract.</p>
  </div>
  <div class="side">Coursework for Course Name, spring 2026<br><a href="assets/pdf/paper-slug.pdf">Paper</a></div>
</li>
```

If there is no public PDF, use a request link instead:

```html
<a href="mailto:thang.c.ngn@gmail.com?subject=Paper%20request">Request the paper</a>
```

## Customization

- Colors and fonts live in `:root` at the top of `assets/css/site.css`.
- The two Han and math fonts are subsets that hold only the characters used on the
  home page. A new character needs a new subset, or it falls back to a system font.
- Portrait: `assets/img/portrait.jpg`, 4:5. The original is `assets/img/headshot.jpg`.
