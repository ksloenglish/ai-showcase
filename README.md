# K S Lo English: AI Resource Showcase

This repository contains the **public static website** for the K S Lo English AI Resource Showcase. It is designed for GitHub Pages at `https://ksloenglish.github.io/ai-showcase/`.

## Publishing

Every push to `main` runs the GitHub Pages deployment workflow. The repository uses only static HTML, CSS, JavaScript and versioned local assets; it has no database, login, server-side importer or `/admin` route.

For showcase changes made through Manus, use the paired release command after the content and UI work is ready. It runs the required local checks, commits and pushes `main`, waits for the GitHub Pages workflow, then runs the browser regression suite against the live site:

```bash
GITHUB_RELEASE_MESSAGE="feat: describe the public update" pnpm release:github
```

Do not report an update complete until this command has succeeded, including the matching `deploy-pages.yml` run and live browser regression. The canonical source is this repository on `main`; no former Manus project or checkpoint is required.

## Future update workflow

The editorial workflow is intentionally simple. When a resource is ready, upload the following materials in a Manus chat and say whether the item is new or an update:

| File or detail | Required use |
|---|---|
| Markdown guide | Explains the resource and contains the reusable prompt |
| Sample PDF or live URL | Provides the downloadable output or external action |
| Preview image | Required for a new live site, video or AI tool; preferred for every resource |
| Brief note | Give the title, category and any replacement instructions |

The site is then updated, checked for structure, links, responsive behaviour and accessibility, and released to GitHub Pages as part of the same Manus task. No Google Drive scan, Manus sign-in or in-site management task is required.

## Local checks

```bash
pnpm install
pnpm test
pnpm check
pnpm verify:assets
VITE_BASE_PATH=/ai-showcase/ pnpm build
VITE_BASE_PATH=/ai-showcase/ pnpm preview --host 0.0.0.0
STATIC_BASE_URL=http://localhost:4173/ai-showcase pnpm verify:browser
```

## Asset policy

All resource guides, downloadable samples, previews, logo and editorial imagery are stored in `public/assets/`. The `scripts/export-manus-assets.mjs` script documents the one-time export from the former Manus-managed storage. Future assets are committed to this repository as part of each reviewed update.

### Interactive screenshot refreshes

Capture the current public initial page at scroll position zero, after its fonts, images and content have loaded, in a clean browser context. Preserve supplied screenshots exactly. Retain the existing card/detail geometry (16:10 by default; 16:9 for the News Reader), top-centred image positioning, guide and action URL. If a live link redirects, verify the destination is the intended resource and record the actual capture source without silently replacing the original action link.

Encode refreshed captures as lossless WebP under new date-and-hash filenames. Record their byte size, dimensions, SHA-256, public source URL, capture date and viewport in `public/assets/manifest.json`; update the exact source-fidelity fixtures in `scripts/fixtures/interactive-previews.json`. A protected or unavailable resource must keep its approved useful screenshot until an authentic replacement is supplied; never use a sign-in, error or loading screen as its preview.

The browser suite checks all six Interactive cards on desktop, tablet and mobile, and every Interactive detail page on desktop and mobile. To save review screenshots outside the repository, set `STATIC_SCREENSHOT_DIR` when running `pnpm verify:browser`.
