# Yueyi Liu — Personal Academic Homepage & Blog

Minimal, zero-build personal academic homepage and Markdown blog inspired by [hzmsailor.github.io](https://hzmsailor.github.io), built with plain HTML5, CSS3, and vanilla JavaScript.

- **Repository**: `https://github.com/yueyi-liu-2008/CV`
- **GitHub Pages URL** (after enabling Pages): `https://yueyi-liu-2008.github.io/CV/`

---

## Structure

```text
.
├── .nojekyll               # Disables Jekyll processing on GitHub Pages
├── index.html              # Main academic homepage (About, News, Education, Publications, Blog, Honors)
├── style.css               # Shared warm-paper + dot-grid stylesheet
├── cv.html                 # Printable web CV (Print / Save as PDF)
├── assets/
│   ├── avatar.png
│   ├── xjtu-badge.svg
│   └── pubs/               # Publication teaser diagrams (can be replaced with paper figures/GIFs)
└── blog/
    ├── index.html          # Blog listing with tag filter & search
    ├── post.html           # Markdown + KaTeX post reader
    ├── blog.js             # Client-side post loader & renderer
    ├── posts.json          # Post metadata index
    └── posts/              # Markdown articles (*.md)
```

---

## Enable GitHub Pages (部署步骤)

1. Open **Settings → Pages** in the repository: `https://github.com/yueyi-liu-2008/CV/settings/pages`
2. Under **Build and deployment → Source**, choose **Deploy from a branch**.
3. Select branch **`main`** and folder **`/ (root)`**, then click **Save**.
4. Wait ~1 minute and visit `https://yueyi-liu-2008.github.io/CV/`.

> Tip: If you later rename this repository to `yueyi-liu-2008.github.io`, all relative links will automatically work at `https://yueyi-liu-2008.github.io/` with zero code changes.

---

## Add a New Blog Post (添加新博客)

1. Write a Markdown file in `blog/posts/<slug>.md` (supports GFM tables, code blocks, and `$...$` / `$$...$$` LaTeX math).
2. Add an entry to `blog/posts.json`:
   ```json
   {
     "slug": "your-slug",
     "title": "Your Post Title",
     "date": "2026-12-10",
     "tags": ["Research", "Notes"],
     "readingTime": "4 min read",
     "summary": "Short description displayed on the blog index."
   }
   ```

---

## Local Preview (本地预览)

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/` in your browser.
