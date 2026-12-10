---
title: "Your Post Title"
date: 2026-12-10
authors:
  - name: "Your Name"
    url: "https://github.com/your-handle"
tags:
  - Engineering
summary: "One or two concise sentences (under 240 characters) shown on /blog/ and in social link previews."
math: false
draft: true
---

Opening paragraph explaining the problem, why it matters, and what this post covers.

## Background

Explain the context. Link to projects like [Nullius](/nullius/) or [Belle](/belle/).

> [!NOTE]
> Use GitHub-style callouts (`NOTE`, `TIP`, `IMPORTANT`, `WARNING`, `CAUTION`) for key takeaways or caveats.

## Architecture & Results

Place images and diagrams in `public/blog/assets/<slug>/` and reference them with root-relative paths:

![Diagram caption](/blog/assets/your-post-slug/diagram.svg)

```python
# Syntax-highlighted at build time with Shiki (zero client-side JS)
def evaluate(agent, benchmark):
    return benchmark.run(agent)
```

If `math: true` is set in front matter, inline `$E = mc^2$` and block equations render via KaTeX:

$$
\text{Score} = \frac{1}{N} \sum_{i=1}^{N} \text{pass}(t_i)
$$

## What's Next

Wrap up with links to the GitHub repository, documentation, or related posts.
