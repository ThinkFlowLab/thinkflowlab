---
title: "ThinkFlow Lab Blog Template"
date: 2026-12-10
authors:
  - name: "ThinkFlow Lab"
    url: "https://github.com/thinkflowlab"
tags:
  - Lab
  - Engineering
summary: "A live reference template demonstrating Markdown, syntax highlighting, callouts, diagrams, KaTeX math, and RSS, plus how to contribute a post."
math: true
draft: false
unlisted: true
---

Welcome to the ThinkFlow Lab blog. This **blog template** post demonstrates every authoring feature supported by our static blog pipeline, and shows contributors how easy it is to publish an engineering note or benchmark deep dive.

## How the Blog Works

Posts live as plain Markdown files in `content/blog/` with YAML front matter. At build time, `scripts/build-blog.mjs` compiles them into static HTML under `public/blog/` and generates `/blog/rss.xml`, served directly by our existing Cloudflare Worker with zero runtime overhead.

![ThinkFlow Lab blog build pipeline: Markdown to static HTML served by Cloudflare Worker](/blog/assets/blog-template/pipeline.svg)

> [!NOTE]
> Local preview works out of the box with `npm run dev`, no Cloudflare secrets required.

## Supported Formatting

### Syntax-Highlighted Code Blocks

Fenced code blocks are highlighted at build time using Shiki, shipping zero client-side JavaScript:

```python
def pass_at_k(results: list[bool]) -> float:
    """Compute pass rate across benchmark tasks."""
    if not results:
        return 0.0
    return sum(results) / len(results)
```

### GitHub-Style Callouts

> [!TIP]
> Set `draft: true` in front matter while drafting. Draft posts are excluded from production builds and can be previewed locally with `npm run build:blog -- --drafts`.

> [!WARNING]
> Keep `summary` under 240 characters so index rows and social link previews stay crisp.

### Tables

| Feature | Implementation | Client JS |
| --- | --- | --- |
| Markdown & GFM | `marked` | 0 KB |
| Code highlighting | `shiki` (build-time) | 0 KB |
| Math equations | `katex` (`math: true`) | 0 KB |
| RSS feed | `/blog/rss.xml` | 0 KB |

### Math Equations (KaTeX)

When `math: true` is enabled in front matter, both inline math like $p = \frac{k}{N}$ and display equations render at build time:

$$
\text{PassRate}(\mathcal{A}, \mathcal{B}) = \frac{1}{|\mathcal{B}|} \sum_{t \in \mathcal{B}} \mathbb{1}\big[\text{verify}(\mathcal{A}(t)) = \text{pass}\big]
$$

## How to Contribute a Post

1. Copy the starter template:
   ```bash
   cp content/blog/_template.md content/blog/YYYY-MM-DD-your-slug.md
   ```
2. Fill in `title`, `date`, `authors`, `tags`, and `summary` in the YAML front matter, and set `draft: false` when ready.
3. Place any images or diagrams in `public/blog/assets/your-slug/` and reference them as `/blog/assets/your-slug/figure.png`.
4. Preview locally with `npm run dev` and open `http://localhost:8787/blog/`.
5. Open a pull request with your Markdown file and image assets.

See the full contributor guide in [`content/blog/README.md`](https://github.com/thinkflowlab/thinkflowlab/blob/main/content/blog/README.md).
