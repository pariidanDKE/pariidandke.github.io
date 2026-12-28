# pariidandke.github.io

Personal projects site for Dan Parii, published with GitHub Pages.

## How it works

This repo is named `pariidandke.github.io`, which makes it a GitHub Pages
**user site**: GitHub automatically publishes the root of the `main` branch to
**https://pariidandke.github.io**. No build step — it's plain static files.

- `index.html` — the homepage (intro, publications, projects)
- `about.html`, `projects/*.html`, `pubs/*.html` — the other pages
- `style.css` — all styles
- `assets/lattice.js` — the drawings: the animated network on the homepage and
  the small emblem for each project and paper. To add an emblem, add an entry
  to `GLYPHS` and put `<span class="glyph" data-glyph="name"></span>` in the page.
- `.nojekyll` — tells GitHub to skip Jekyll processing and serve files as-is

## Editing

Edit `index.html` to add/change projects, then commit and push to `main`.
Changes go live in a minute or two.

## Local preview

Open `index.html` directly in a browser, or run a local server:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Enabling Pages (one-time)

If the site isn't live yet, go to the repo's **Settings → Pages** and set the
source to **Deploy from a branch → `main` / root**.
