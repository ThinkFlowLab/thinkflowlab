# thinkflowlab.ai

The landing page and the router of the domain. One worker (`src/worker.js`)
serves `public/` at the root and forwards each project's path to that
project's own host, path unchanged, so the address bar stays on the domain.

| Path | Served by |
| --- | --- |
| `/` | the landing page, `public/index.html` |
| `/nullius/` | the Nullius page, `public/nullius/` (its source is kept in the Nullius site folder; copy it here to update) |
| `/belle/` | the Belle page, `public/belle/index.html` (one self-contained file; copy it here to update) |
| `/nullius/docs/*` | the Nullius documentation, from its host |
| anything else | the files in `public/`, else 404 |

A project is one line in `PROJECTS` in `src/worker.js`. Its host admits the
router by a service token, which lives only on the host as the worker's
secrets (`ACCESS_CLIENT_ID`, `ACCESS_CLIENT_SECRET`). Nothing secret is in
this repository.

## Editing the landing page

Edit `public/index.html` and `public/style.css`. Preview locally with
`npm run dev`; project paths need the secrets and only work deployed.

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
