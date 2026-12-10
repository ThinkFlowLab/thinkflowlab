# thinkflowlab.ai

The landing page and the router of the domain. One worker (`src/worker.js`)
serves `public/` at the root and forwards each project's path to that
project's own host, path unchanged, so the address bar stays on the domain.

| Path | Served by |
| --- | --- |
| `/` | the landing page, `public/index.html` |
| `/blog/` | the blog index, articles (`/blog/<slug>/`), and RSS (`/blog/rss.xml`), built from `content/blog/` |
| `/nullius/` | the canonical Nullius landing page, `public/nullius/` |
| `/belle/` | the Belle page, `public/belle/index.html` (one self-contained file; copy it here to update) |
| `/nullius/docs/*` | the Nullius documentation, from its host |
| anything else | the files in `public/`, else 404 |

A project is one line in `PROJECTS` in `src/worker.js`. Its host admits the
router by a service token, which lives only on the host as the worker's
secrets (`ACCESS_CLIENT_ID`, `ACCESS_CLIENT_SECRET`). Nothing secret is in
this repository.

## Editing the landing page

Edit `public/index.html` and `public/style.css`. Preview locally with
`npm run dev`; the local `/nullius/` landing works without secrets. The documentation proxy needs secrets and works deployed.

Edit the Nullius landing page in `public/nullius/`. Nullius supplies catalogue facts and documentation; its documentation build is proxied at `/nullius/docs/`.

The landing is one self-contained file, `public/nullius/index.html`. It does not load the scripts in `public/nullius/assets/`; the agent, benchmark and port names, versions and pins in its figures are copied by hand from `assets/product-facts.js`, so update both together. The homepage still uses `assets/fonts.css`.

`public/nullius/assets/facts.js` records the exact Nullius main commit used for its catalogue, conformance records, compatibility matrix and judge choices. Update these together from the bundled definitions and `standard.match.fit`, never personal catalogue overlays. Counts exclude example agents. Keep dataset coverage distinct from catalogue size, and keep illustrative run numbers labelled: the landing's footer says which figures are invented. Check the named commit and release status before adopting installer, builder or catalogue changes from an open PR. The documentation host deployment is independent; its commit must be checked separately.

The landing is a normal scrolling page: a hero with an animated canvas, then one section per chapter, each with a figure that plays while it is on screen. Every figure sits in a box of fixed size, so nothing moves the layout while it animates. The hero canvas stops drawing when it is off screen or the tab is hidden, and shows one still frame under reduced motion. Do not add wheel interception or scroll snapping. Its fonts load from Fontshare and Google Fonts, not from `assets/fonts/`.

The landing has a light and a dark appearance. The button in the nav stores the choice under the `theme` key; with none stored, the page follows the system. Every colour is a token defined twice at the top of the stylesheet, once per appearance. The hero canvas reads the `--ad-*` tokens and redraws when the appearance changes, so add a colour as a token, never as a literal in a rule or in the canvas code.

## Contributing a blog post

Blog posts live as Markdown files in `content/blog/` and are compiled into `public/blog/` by `npm run build:blog` (which also runs automatically in `npm run dev` and `npm run deploy`).

1. Copy `content/blog/_template.md` to `content/blog/YYYY-MM-DD-<slug>.md`.
2. Fill in the YAML front matter (`title`, `date`, `authors`, `tags`, `summary`, optional `math: true`) and set `draft: false` when ready to publish.
3. Put any images or diagrams in `public/blog/assets/<slug>/` and reference them as `/blog/assets/<slug>/<file>`.
4. Preview locally with `npm run dev` and open `/blog/` and `/blog/<slug>/`.
5. Commit only your Markdown file and image assets — generated HTML under `public/blog/` is gitignored and built on deploy.

See [`content/blog/README.md`](content/blog/README.md) for the full authoring guide (callouts, Shiki code highlighting, KaTeX math, and review checklist).

## Deploying

Pushes and merges to `main` deploy automatically via `.github/workflows/deploy.yml`
using the repository Actions secrets `CLOUDFLARE_API_TOKEN` and
`CLOUDFLARE_ACCOUNT_ID`. Pull requests do not deploy, and concurrent deployment
requests run one at a time. You can also trigger a manual re-deploy from
**Actions → Deploy website → Run workflow**, selecting `main`.

To deploy locally instead, log in to Cloudflare or provide those credentials
in the environment, then run:

```bash
npm ci
npm run deploy
```

## Access

While the site is private, a login in front of the whole domain allows a
list of emails. To open the landing page and keep a project private, narrow
the login's application to that project's path.
