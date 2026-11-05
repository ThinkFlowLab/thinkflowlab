# thinkflowlab.ai

The landing page and the router of the domain. One worker (`src/worker.js`)
serves `public/` at the root and forwards each project's path to that
project's own host, path unchanged, so the address bar stays on the domain.

| Path | Served by |
| --- | --- |
| `/` | the landing page, `public/index.html` |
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

`public/nullius/assets/facts.js` records the exact Nullius main commit used for its catalogue, conformance records, compatibility matrix and judge choices. Update these together from the bundled definitions and `standard.match.fit`, never personal catalogue overlays. Counts exclude example agents. Keep dataset coverage distinct from catalogue size, and keep illustrative run numbers labelled. Check the named commit and release status before adopting installer, builder or catalogue changes from an open PR. The documentation host deployment is independent; its commit must be checked separately.

The landing uses one continuous canvas with normal browser scrolling. Below 600px, the same chapter state drives focused phone diagrams with fewer objects and larger labels. Scene progress is retained on return, and completed explanatory sequences hold their results; do not add wheel interception, scroll snapping or periodic scene resets.

## Deploying

Deploy manually from **Actions → Deploy website → Run workflow**, selecting
`main`. The workflow uses the repository Actions secrets
`CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Pushes and pull requests
do not deploy; concurrent deployment requests run one at a time.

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
