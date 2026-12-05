Welcome! This space hosts my research notes, paper reading summaries, and technical essays on **Image and Video Generation**, **Video Editing**, and **Embodied AI**.

欢迎来到我的个人主页与学术博客。这里主要记录我在图像与视频生成、视频编辑以及具身智能方向的研究笔记与学习总结。

---

## Why a Zero-Build Static Blog?

Inspired by [hzmsailor.github.io](https://hzmsailor.github.io), this site avoids heavy build pipelines and runs directly on **plain HTML5, CSS3, and client-side Markdown + KaTeX rendering**. That means:

- Fast loading and effortless GitHub Pages deployment (no Ruby, Node, or Hugo versions to break).
- Full support for LaTeX equations, e.g. inline $\mathcal{L}_{\text{MMD}}(P_\theta, P_{\text{data}})$ and display blocks:

$$
\mathrm{MMD}^2(\mathcal{F}, P_\theta, P_{\text{data}}) = \left\| \mathbb{E}_{x \sim P_\theta}[\phi(x)] - \mathbb{E}_{y \sim P_{\text{data}}}[\phi(y)] \right\|_{\mathcal{H}}^2
$$

- Clean syntax-friendly code blocks and responsive typography across desktop and mobile.

> Tip: You can also view my web-friendly resume at [CV](../cv.html) or return to the [Homepage](../).

---

## How to Publish a New Post

Adding a new article takes two quick steps:

1. Create a Markdown file under `blog/posts/<your-slug>.md`.
2. Add a corresponding metadata entry to `blog/posts.json`:

```json
{
  "slug": "my-new-post",
  "title": "Post Title",
  "date": "2026-12-10",
  "tags": ["Research", "Notes"],
  "readingTime": "5 min read",
  "summary": "One-sentence summary shown on the blog index."
}
```

Push to `main`, and GitHub Pages updates automatically!
