# Deep Mangroliya: portfolio

Personal site of Deep Mangroliya, AI Engineer. Built with [Astro](https://astro.build) as a static site, plus an Ask panel that streams cited answers from a Python FastAPI agent in [`api/`](api/) (Llama 3.3 70B on Cloudflare Workers AI).

## Develop

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # static output in dist/
npm run preview    # serve dist/
```

## Edit content

All copy lives in typed data files. Pages render from them, so there's no copy to hunt for in the markup.

| File | What it holds |
|---|---|
| `src/data/site.ts` | name, role, email, social links, navigation, education |
| `src/data/experience.ts` | roles, workstreams, headline metrics |
| `src/data/projects.ts` | case studies: problem, approach, architecture, decisions, results, links |
| `src/data/principles.ts` | engineering philosophy |
| `src/data/writing.ts` | published notes (the Writing page lists these) |

To add a project, add an object to `projects.ts`. Its case-study page is generated at `/projects/<slug>/`.

## Structure

```
src/
  layouts/Base.astro       head, SEO, Open Graph, JSON-LD, header and footer
  components/
    Header.astro           sticky navigation with current-page state
    Footer.astro           contact block (#contact on every page)
    Section.astro          margin-label section, the core layout device
    Ledger.astro           ruled figures ("spec sheet")
    Trace.astro            hero NL2SQL trace instrument
    ProjectList.astro      editorial project index
    Diagram.astro          architecture flow in accessible HTML
  pages/                   index, work, about, projects/, projects/[slug], writing, 404
  styles/global.css        tokens (colour, type, spacing), base, utilities
scripts/
  og.mjs + og.html         renders public/og.png (1200×630) with headless Chrome
```

## Change and deploy

Deploys run only from GitHub Actions ([`.github/workflows/ci-pipeline.yml`](.github/workflows/ci-pipeline.yml)). PR rules: [`CONTRIBUTING.md`](CONTRIBUTING.md).

1. Branch from `main` and make the change.
2. If you changed page text, refresh the Ask agent's copy of it:
   ```bash
   npm run build && api/scripts/sync_corpus.sh
   ```
3. Open a PR to `main`. CI builds the site, runs the API's five gates (ruff, format, mypy, import contracts, tests), builds the Docker image, and fails if step 2 was skipped.
4. Merge. CI pushes the Docker image to GitHub Container Registry, deploys the API Worker and checks its health, then deploys the site to Cloudflare Pages.

| Piece | Where it runs |
|---|---|
| Site | Cloudflare Pages, `deepmangroliya` project, https://deepmangroliya.com (also https://deepmangroliya.pages.dev) |
| Ask API | Cloudflare Python Worker `deep-portfolio-ask`, using the Workers AI binding (no model API key) |
| Docker image | `ghcr.io/deepmangroliya/deep-portfolio-ask`: the same API under uvicorn, for any container host |

One-time setup, in the GitHub repository's settings:

- **Secret** `CLOUDFLARE_API_TOKEN`: a Cloudflare token with *Workers Scripts: Edit* and *Cloudflare Pages: Edit*.
- **Variables** (optional, to change the domain): `SITE_URL`, `ASK_API_URL`. Add the new site address to `ASK_CORS_ORIGINS` in `api/wrangler.jsonc`.

Run the image anywhere (it needs an OpenAI-compatible model server):

```bash
docker run -p 8080:8080 -e ASK_MODEL__BASE_URL=http://host.docker.internal:11434/v1 -e ASK_MODEL__NAME=qwen2.5:3b ghcr.io/deepmangroliya/deep-portfolio-ask
```

For a hosted model API, also pass `ASK_MODEL__API_KEY` as a secret.

## Quality notes

- Semantic landmarks, a skip link, visible focus and one `h1` per page. Text contrast is at least 4.5:1 in both themes.
- Light and dark themes follow the OS setting. All motion is disabled under `prefers-reduced-motion`.
- Fonts are self-hosted variable woff2 files with subset unicode ranges. CSS is inlined, so a page loads with no render-blocking requests.
- Pages crossfade through native cross-document View Transitions, with no JavaScript.
