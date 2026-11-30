# Phạm Ngọc Thọ, Fullstack AI Engineer

Static, bilingual (English and Vietnamese) portfolio. Plain HTML, CSS, and JavaScript; there is no build step or dependency install.

## Structure

| Path | What it holds |
|---|---|
| `index.html` | Home page |
| `projects/*.html` | Case studies |
| `assets/site.css` | Design tokens and all styles |
| `assets/site.js` | Language switch, mobile menu, copy email |
| `assets/og.png` | Link preview image |
| `robots.txt`, `sitemap.xml` | Search engine files |

Both languages live side by side in the HTML as `lang="en"` and `lang="vi"` elements, and CSS shows the active one. When you edit a sentence, edit its pair too; the tests fail if a block has no translation.

The header and footer are repeated in each page, so change them in all five files.

## Run locally

```bash
python -m http.server 8000
```

Open <http://localhost:8000>. Stop the server with `Ctrl+C`.

## Check

```bash
node --test tests/portfolio.test.js
```

## If the domain changes

Replace `https://portfolio-phamtho.vercel.app` in the HTML pages, `robots.txt`, and `sitemap.xml`.

Document OCR (`projects/ocr-v3.html`) is a private repository and People Counting is not published, so neither has a source link.
