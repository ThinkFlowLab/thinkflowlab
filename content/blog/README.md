# Contributing a Blog Post

Anyone can contribute an engineering note, benchmark deep dive, or project update to `thinkflowlab.ai/blog/`.

## Quick Start

1. **Copy the template** into `content/blog/` using the filename format `YYYY-MM-DD-<slug>.md`:
   ```bash
   cp content/blog/_template.md content/blog/2026-12-15-my-post-title.md
   ```
   The URL will be `/blog/<slug>/` (for example, `/blog/my-post-title/`).

2. **Fill in the YAML front matter**:
   ```yaml
   ---
   title: "My Post Title"
   date: 2026-12-15
   authors:
     - name: "Your Name"
       url: "https://github.com/your-handle"
   tags:
     - Nullius
     - Engineering
   summary: "A concise 1–2 sentence summary (under 240 characters) for the index and link previews."
   math: false      # Set to true to enable KaTeX ($inline$ and $$block$$)
   draft: false     # Set to true while working; drafts are skipped in production builds
   unlisted: false  # Set to true to publish the page without listing it on /blog/ or in the RSS feed
   ---
   ```

3. **Add images or figures (optional)**:
   Put figures in `public/blog/assets/<slug>/` and reference them with root-relative paths:
   ```markdown
   ![Architecture diagram](/blog/assets/my-post-title/architecture.png)
   ```

4. **Preview locally**:
   ```bash
   npm install
   npm run dev
   ```
   Open `http://localhost:8787/blog/` to inspect the blog index, your post at `/blog/<slug>/`, and `/blog/rss.xml`.
   To preview posts with `draft: true`, run `npm run build:blog -- --drafts` before `npx wrangler dev`.

5. **Open a Pull Request**:
   - Commit only your Markdown file in `content/blog/` and any image assets in `public/blog/assets/<slug>/`.
   - Generated HTML (`public/blog/index.html`, `public/blog/<slug>/index.html`, `public/blog/rss.xml`) is ignored by Git and built automatically during deployment.

The template at `/blog/blog-template/` is an unlisted post. The blog index links to it as the writing guide, and it must stay published.

## Supported Markdown Features

- **Syntax highlighting**: Fenced code blocks (` ```python `, ` ```bash `, ` ```ts `, etc.) are highlighted at build time with Shiki.
- **GitHub-style callouts**:
  ```markdown
  > [!NOTE]
  > Helpful background context.

  > [!TIP]
  > Best practice or shortcut.

  > [!IMPORTANT]
  > Key requirement.

  > [!WARNING]
  > Potential pitfall.

  > [!CAUTION]
  > High-risk action.
  ```
- **Math (KaTeX)**: Set `math: true` in front matter to render inline `$a^2 + b^2 = c^2$` and display `$$...$$` equations.
- **Tables & Figures**: Standard GitHub Flavored Markdown tables and standalone images (automatically wrapped in `<figure>` with alt text as `<figcaption>`).
- **Table of Contents**: Automatically generated for posts with 3 or more `##` / `###` headings.

## Review Checklist

Before opening a PR, verify:
- `npm run build:blog` succeeds with zero errors.
- `summary` is under 240 characters and `draft` is `false`.
- All image paths start with `/blog/assets/<slug>/` and render properly in `npm run dev`.
- Links to internal pages use root-relative paths (`/nullius/`, `/belle/`, `/blog/`).
