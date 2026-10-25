# thinkflowlab.ai

The landing page and the router of the domain. One worker (`src/worker.js`)
serves `public/` at the root and forwards each project's path to that
project's own host, path unchanged, so the address bar stays on the domain.

| Path | Served by |
| --- | --- |
| `/` and anything not a project | the files in `public/` |
| `/nullius/*` | the Nullius documentation, from its host |

A project is one line in `PROJECTS` in `src/worker.js`. Its host admits the
router by a service token, which lives only on the host as the worker's
secrets (`ACCESS_CLIENT_ID`, `ACCESS_CLIENT_SECRET`). Nothing secret is in
this repository.

## Editing the landing page

Edit `public/index.html` and `public/style.css`. Every push to `main` deploys.

## Deploying

The host builds and deploys from `main` through its GitHub integration,
with `wrangler deploy`. By hand, logged in to the host:

```bash
npm install
npm run deploy
```

`npm run dev` serves the landing page locally; project paths need the
secrets and only work deployed.

## Access

While the site is private, a login in front of the whole domain allows a
list of emails. To open the landing page and keep a project private, narrow
the login's application to that project's path.
