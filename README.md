<a href="https://thinkflowlab.ai/brand/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/brand/social/banner-on-dark.png">
    <img alt="ThinkFlow Lab logo downloads" src="public/brand/social/banner.png">
  </picture>
</a>

# thinkflowlab.ai

The landing page and domain router for **ThinkFlow Lab**. A single Cloudflare Worker (`src/worker.js`) serves static pages from `public/` and proxies each hosted project under its path on `thinkflowlab.ai`, keeping the address bar on the main domain.

## ThinkFlow Lab logos

[Browse the logos](https://thinkflowlab.ai/brand/) or [download the complete ZIP](https://thinkflowlab.ai/brand/thinkflowlab.zip).
The [source directory](public/brand/) includes SVG and PNG logos, icons and social previews.
After editing an asset, rebuild the archive from `public/brand/` with
`find marks lockups social web -type f ! -name '.*' | LC_ALL=C sort | zip -X -FS thinkflowlab.zip -@`.
Keep the root favicon and touch icon copies in sync with `public/brand/web/`.

## Projects

| Project | Description | Links |
| --- | --- | --- |
| **openSkydive** | Control desktop apps by voice or text. | [Website](https://thinkflowlab.ai/openskydive/) · [GitHub](https://github.com/ThinkFlowLab/openSkydive) |
| **OpenVoice** | Dictate into any app. | [Website](https://thinkflowlab.github.io/OpenVoice/) · [GitHub](https://github.com/ThinkFlowLab/OpenVoice) |
| **Belle** | Ask questions in team chat. | [Website](https://thinkflowlab.ai/belle/) · [GitHub](https://github.com/ThinkFlowLab/belle) |
| **FlyBot** | Host a shared workspace for people and agents. | [GitHub](https://github.com/ThinkFlowLab/FlyBot) |
| **OpenDirector** | Generate and edit video clips. | [Website](https://thinkflowlab.github.io/OpenDirector/en/) · [GitHub](https://github.com/ThinkFlowLab/OpenDirector) |
| **AgentDescent** | Test changes to prompts and skills. | [Website](https://thinkflowlab.github.io/agentdescent/) · [GitHub](https://github.com/ThinkFlowLab/agentdescent) |
| **system1-agents** | Try agents for browsers, games and robots. | [GitHub](https://github.com/ThinkFlowLab/system1-agents) |
| **Nullius** | Run benchmarks and inspect the evidence behind each score. | [Website](https://thinkflowlab.ai/nullius/) · [GitHub](https://github.com/ThinkFlowLab/nullius) · [Docs](https://thinkflowlab.ai/nullius/docs/) |

## Routing

| Path | Served by |
| --- | --- |
| `/` | Landing page (`public/index.html`) |
| `/blog/` | Blog index, posts (`/blog/<slug>/`), and RSS (`/blog/rss.xml`), built from `content/blog/` |
| `/belle/` | Self-contained Belle page (`public/belle/index.html`) |
| `/nullius/` | Canonical Nullius landing page (`public/nullius/index.html`) |
| `/openskydive/` | openSkydive page (`public/openskydive/index.html`) and its hero demo script (`public/openskydive/assets/`) |
| `/nullius/docs/*` | Proxied from the Nullius docs host (`PROJECTS` in `src/worker.js`) |
| Anything else | Matching static file in `public/`, otherwise 404 |

Each proxied project is one entry in `PROJECTS` in `src/worker.js` (longest matching path wins). Its upstream host admits the router using a Cloudflare Access service token stored only as Worker secrets (`ACCESS_CLIENT_ID`, `ACCESS_CLIENT_SECRET`). No secrets live in this repository.

## Repository layout

```text
src/worker.js            Cloudflare Worker router and Access proxy
public/                  Static site root (index.html, style.css, belle/, nullius/, openskydive/, blog/)
tests/                   Node tests (`npm test`)
content/blog/            Markdown blog posts, _template.md, and authoring guide
scripts/build-blog.mjs   Static blog & RSS builder (Marked, Shiki, KaTeX)
wrangler.jsonc           Cloudflare Worker & static assets configuration
```

## Local development

Requires Node.js 24+.

```bash
npm ci
npm run dev
```

`npm run dev` builds the blog (`npm run build:blog`) and starts Wrangler locally (default `http://localhost:8787`). Static routes (`/`, `/blog/`, `/belle/`, `/nullius/`, `/openskydive/`) work without secrets; proxied routes such as `/nullius/docs/*` require the deployed Access secrets.

## Editing pages

### Root landing page

Edit `public/index.html` and `public/home/home.css`. Each project has a transparent engraving in `public/home/art/`.
The homepage, the blog and the logo page share the colours, type, header and footer in `public/style.css` and the fonts in `public/nullius/assets/fonts.css`. See [the design guide](AGENTS.md) for new projects.
The groups keep the ids `assistants`, `teams`, `creative`, `research` and `evaluation`, because other pages may link to them. `npm test` checks these ids and every internal link on the homepage, the blog and the logo page.

### Belle

`public/belle/index.html` is a single self-contained file; copy the updated build here to update `/belle/`.
The header's lab link, the start buttons, the bell's position and the timing of the first example were edited in this file. Carry them into Belle's page source before copying a new build here.

### Nullius

Edit the Nullius landing page in `public/nullius/index.html` (its documentation is built and deployed independently, then proxied at `/nullius/docs/`):

- **Self-contained page & facts sync:** `public/nullius/index.html` does not load scripts from `public/nullius/assets/`. Agent, benchmark, and port names, versions, and pins in its figures are copied from `public/nullius/assets/product-facts.js`—update both together.
- **Catalogue accuracy:** `public/nullius/assets/facts.js` records the exact Nullius `main` commit behind its catalogue, conformance records, compatibility matrix, and judge choices. Update these together from the bundled definitions and `standard.match.fit` (never personal overlays). Exclude example agents from counts, keep dataset coverage distinct from catalogue size, and keep illustrative run numbers labelled in the footer. Check commit and release status before adopting changes from open PRs; check the docs host commit separately.
- **Layout, motion, and fonts:** Normal scrolling page only—do not add wheel interception or scroll snapping. Each figure sits in a fixed-size box so animation never shifts layout. The opening shows four captures of the Nullius app from `public/nullius/assets/app/`, each in light and dark and in a wide and a phone size. Take all sixteen again when the app's look changes, and update the version in their captions and in the footer. Fonts load from `public/nullius/assets/fonts.css`.
- **Light and dark themes:** The nav toggle persists the choice in `localStorage` under `theme` (defaulting to system preference). Define every colour as a token once per appearance at the top of the stylesheet. Never hardcode colour literals in CSS rules.

### openSkydive

Edit `public/openskydive/index.html`. Most colours are CSS variables on the `.th` rule at the top of the page's stylesheet. The hero demo screen uses literal colours. The page loads its fonts from Google Fonts.

The hero demo shows one task at four moments: Thinking, Working, Confirm and Done. `public/openskydive/assets/demo-model.js` defines each moment's tone, pill text, mascot pose, cursor position and step states. The stylesheet maps each tone to a glow colour. `public/openskydive/assets/demo.js` writes those values into the page and moves to the next moment every 3.6 seconds. Under `prefers-reduced-motion` the demo starts paused. `npm test` runs the tests in `tests/`.

Search engines read four things that must stay in step with the page. The `<title>`, the description and the `<h1>` each say that openSkydive is an alternative to OpenAI Skydive. The `FAQPage` entries in the page's structured data repeat the questions and answers of the Questions section word for word: change both together. `public/openskydive/llms.txt` describes the project for AI crawlers, and `public/openskydive/assets/social.png` (1280 by 640) is the picture shown when the page is shared; its source is `brand/social-preview.svg` in the openSkydive repository. `public/sitemap.xml` lists the site's pages, and `public/robots.txt` names the sitemap. `tests/openskydive-search.test.mjs` checks all of this.

The Demos section plays four clips, `public/openskydive/assets/demo-*.mp4`, each with a poster image `demo-*.jpg`. The clips are converted from the openSkydive README demo GIFs with `ffmpeg -i <name>.gif -movflags +faststart -pix_fmt yuv420p -c:v libx264 -preset slow -crf 22 -an demo-<name>.mp4`. The page script starts each clip when it first scrolls into view, and leaves the clips paused when the visitor's system asks for reduced motion. `src/range.js` answers byte-range requests with 206, which Safari needs to play a `<video>`.

## Contributing a blog post

Blog posts are Markdown files in `content/blog/` compiled into `public/blog/` by `npm run build:blog` (run automatically by `npm run dev` and `npm run deploy`).

1. Copy `content/blog/_template.md` to `content/blog/YYYY-MM-DD-<slug>.md`.
2. Fill in the YAML front matter (`title`, `date`, `authors`, `tags`, `summary`, optional `math: true` and `unlisted: true`) and set `draft: false` when ready to publish.
3. Place images or diagrams in `public/blog/assets/<slug>/` and reference them as `/blog/assets/<slug>/<file>`.
4. Preview locally with `npm run dev` and inspect `/blog/` and `/blog/<slug>/`.
5. Commit only your Markdown file and image assets—generated HTML and RSS under `public/blog/` are gitignored and built on deploy.

See [`content/blog/README.md`](content/blog/README.md) for the full authoring guide (callouts, Shiki highlighting, KaTeX math, draft previews, and review checklist).

## Deploying

Pushes and merges to `main` deploy automatically via `.github/workflows/deploy.yml` using the repository Actions secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Pull requests do not deploy, and concurrent deploys run serially. You can also trigger a manual re-deploy from **Actions → Deploy website → Run workflow** on `main`.

To deploy locally instead, log in to Cloudflare (or set those credentials in your environment) and run:

```bash
npm ci
npm run deploy
```

## Access

While the site is private, a Cloudflare Access login in front of the domain restricts access to an allowlist of emails. To make the landing page public while keeping a project private, narrow the Access application to that project's path.
