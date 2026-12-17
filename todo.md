# Showcase update tasks

## 19 October 2026 — Prepare the GitHub Pages working files

- [x] Prepare `/home/ubuntu/ai-showcase` from `ksloenglish/ai-showcase`, branch `main`, including all versioned source files, Markdown guides, samples, previews, branding assets and deployment scripts.
- [x] Install the repository's pinned toolchain and dependencies; inspect the catalogue, affected-file map and release checks so the next website update can be made directly in this repository.
- [x] Verify the baseline using `pnpm test`, `pnpm check`, `pnpm verify:assets`, `VITE_BASE_PATH=/ai-showcase/ pnpm build` and the existing browser regression suite.
- [x] Record readiness and re-read this task list. This request is preparation only: do not change public resource content, design or routes, and do not push a website release without a requested public change.

## Current project authority

The public static repository on `main` is the sole source of truth. The installed `ai-resource-showcase-webapp` skill and the repository README contain older paired-release instructions; the user's current GitHub-only project instructions supersede those clauses. Do not require or modify a former Manus project, checkpoint, `github-backup`, Drive importer or `/admin` workflow. Do not edit or republish the downloaded skill during this preparation.

## Verified preparation

- Working copy: `/home/ubuntu/ai-showcase`, tracking `origin/main` at `2c7dbd054cbea70d74795c9149688617bd38834f`.
- Repository: https://github.com/ksloenglish/ai-showcase
- Current live site: https://ksloenglish.github.io/ai-showcase/
- Latest existing `deploy-pages.yml` run: successful, https://github.com/ksloenglish/ai-showcase/actions/runs/37815005975
- Toolchain: Node.js 22.13.0, repository-pinned pnpm 10.15.1; Chromium is available at `/usr/bin/chromium`.
- Dependencies installed with the frozen lockfile. Explicit local `pnpm-workspace.yaml` permits esbuild lifecycle scripts; `pnpm ignored-builds` reported none. The dependency lockfile was not changed.
- Catalogue: 18 resources across four categories — seven text-based, three visual, three video and five interactive.
- Assets: 46 catalogue assets plus four site assets verified, with no missing referenced files.
- `pnpm test`: passed, six tests across two files.
- `pnpm check`: passed.
- `pnpm verify:assets`: passed.
- `VITE_BASE_PATH=/ai-showcase/ pnpm build`: passed. Existing large-chunk warnings are non-blocking; no bundle optimisation was attempted.
- `STATIC_BASE_URL=https://ksloenglish.github.io/ai-showcase pnpm verify:browser`: passed. Existing suite verified route fallback, no administration links, static asset URLs, filter persistence, video actions, desktop/mobile axe accessibility audits and horizontal overflow on its audited pages.
- No tracked website source, public assets or routes were modified. No commit, push or new deployment was made. Only `todo.md` and `pnpm-workspace.yaml` are new local repository files; dependencies and build output remain ignored.

## Files for the next update

| Change | Main files |
|---|---|
| Add or revise a resource | `src/resourceCatalogue.ts`, its files in `public/assets/`, `public/assets/manifest.json` |
| Resource counts and integrity expectations | `src/resourceCatalogue.test.ts`, `scripts/verify-static-assets.mjs`, `scripts/verify-static-site.mjs` |
| Guide headings and prompt display | `src/lib/resourceMarkdown.ts`, `src/pages/ResourceDetail.tsx`, `src/components/PromptPanel.tsx` |
| Archive, filters and resource cards | `src/pages/Resources.tsx`, `src/lib/resourceFilters.ts`, `src/lib/resourceFilters.test.ts`, `src/components/ResourceCard.tsx` |
| Homepage and About | `src/pages/Home.tsx`, `src/pages/About.tsx` |
| Design, branding and navigation | `src/index.css`, `src/components/BrandMark.tsx`, `SiteHeader.tsx`, `SiteFooter.tsx`, `SiteLayout.tsx` |
| Routes and Pages deployment | `src/App.tsx`, `public/404.html`, `vite.config.ts`, `.github/workflows/deploy-pages.yml` |

The existing guide parser recognises `## Copy-and-paste prompt`; inspect an existing guide before adding a new one rather than relying on the older generic skill heading examples. Preserve supplied screenshots and the current Signal & Paper design.

## Next public release

First add the requested change to this task list, inspect affected source and assets, implement the change, and update applicable regression coverage. Review all local changes before using the release script because it stages everything. Include the preparation files only after reviewing them with the actual update.

```bash
GITHUB_RELEASE_MESSAGE="feat: describe the requested showcase update" pnpm release:github
```

The command runs local checks, commits and pushes `main`, waits for `deploy-pages.yml`, then verifies the live Pages site. Its older “paired” output wording does not require a Manus checkpoint. Do not run the legacy asset-export or catalogue-preparation migration scripts.

## 19 October 2026 — Add two supplied revision-video resources

- [x] Add the illustrated vocabulary revision video and Essential DSE Paper 3 Tips revision video to the Video archive, matching the supplied YouTube links to their Markdown guides and assigning the next continuous labels S19 and S20.
- [x] Preserve the supplied guides as versioned public assets; add real video previews, accurate summaries and alt text, canonical YouTube actions labelled ‘Watch video’, and permanent detail pages with top-aligned previews and line-wrapped copyable prompts.
- [x] Update catalogue, asset manifest and Vitest/browser regression expectations for twenty resources and five video resources. Verify the new desktop/mobile detail pages, video/guide links, downloads, filters, prompt copying, anchors, keyboard focus, reduced motion, accessibility and horizontal overflow as applicable.
- [x] Run targeted and full tests, `pnpm check`, `pnpm verify:assets`, `VITE_BASE_PATH=/ai-showcase/ pnpm build`, then commit and push `main` with the GitHub release command; wait for successful Pages deployment and live browser verification before reporting completion.
- [x] Mark this release complete, record its commit/deployment evidence, and re-read this task list. Do not use retired Manus checkpoints, private backups, Drive import or `/admin` workflows.

### Local validation

Ten Vitest tests, TypeScript, 50 catalogue assets plus four site assets, the production build, and the expanded browser suite all passed. Source-guide hashes match the supplied files; both original YouTube thumbnails are stored unchanged at 1280 × 720. The new entries use an optional 16:9 preview ratio so their text is not cropped; other resource previews retain their previous layout. Screenshots were captured outside the repository and inspected at desktop/mobile sizes. Local preview uses `VITE_BASE_PATH=/ai-showcase/` as well as the build. A Unicode-decoding issue in the test transport was corrected using native browser fetch; the actual displayed/copied prompt and source guide were already intact.

### Public release evidence

Content commit `a11a9b531d5c9f5565b2c8f947ee74ffce672748` was pushed to `main` with message `feat: add illustrated vocabulary and DSE Paper 3 revision videos`. GitHub Pages deployment [39192742049](https://github.com/ksloenglish/ai-showcase/actions/runs/39192742049) succeeded. The expanded browser regression suite then passed against the live Pages site, including the new full prompts, canonical YouTube actions, uncropped previews, filter/page-top restoration and desktop/tablet/mobile accessibility checks. Live screenshots were saved outside the repository under `/home/ubuntu/ai-showcase-validation/live`.

- S19: https://ksloenglish.github.io/ai-showcase/resources/illustrated-vocabulary-revision-video
- S20: https://ksloenglish.github.io/ai-showcase/resources/essential-dse-paper-3-tips-revision-video

The completed task record is being committed as documentation only; the public content and tested application source remain the verified content release above.

## 20 October 2026 — Add the supplied grammar explainer video

- [x] Add S21, ‘Grammar Explainer Video: Script, Scene Plan and Captions’, to the Video archive with the supplied video `https://www.youtube.com/watch?v=i1YILiniGcw` and its source Markdown guide preserved unchanged.
- [x] Verify the video metadata, store its authentic thumbnail as a versioned static asset, and provide an accurate summary, useful alt text, an uncropped top-aligned 16:9 preview and a ‘Watch video’ action on its permanent detail page.
- [x] Extend catalogue, manifest, Vitest and browser regression coverage for 21 total resources and six videos; verify the new detail page and copyable prompt on desktop/mobile plus existing filters, links, anchors, accessibility, keyboard focus, reduced motion and overflow checks.
- [x] Run unit/type/asset/build and browser checks, commit and push `main` through `pnpm release:github`, wait for successful Pages deployment and live regression verification, then mark complete and re-read this task list. Use the GitHub-only workflow; do not touch retired Manus projects, checkpoints, backup branches, Drive import or administration.

### Local validation

Twelve Vitest tests, TypeScript, 52 catalogue assets plus four site assets, the production build and the expanded browser suite all passed. Desktop/mobile S21 screenshots were inspected; the original 1280 × 720 thumbnail is uncropped and top-aligned. The guide was copied byte-for-byte from the supplied file, with SHA-256 `7028c8cad6503743f8703b31f2c5d6ac42bd9235290a523ff02484b14c434225`. Public YouTube metadata confirms the sample as ‘The present and the past | Kayla’s Grammar Lab | K S Lo English’. The reusable guide describes the output plan; its caption/script requirements are not asserted as independently verified features of the finished sample. No existing resource content or design was changed.

### Public release evidence

Content commit `16040d9205f7b22e5ed3e77b6d8f6fcf23a622a4` was pushed to `main` with message `feat: add grammar explainer video resource S21`. GitHub Pages deployment [39403848492](https://github.com/ksloenglish/ai-showcase/actions/runs/39403848492) succeeded. The live browser suite passed for 21 total resources and six videos, including S21’s exact complete prompt, copying, static uncropped preview, canonical YouTube action and desktop/mobile detail layout. Existing navigation, archive filters, anchors, reduced motion, keyboard focus, accessibility and overflow checks also passed. The completed task record is a documentation-only follow-up; the tested public content remains this release.

S21: https://ksloenglish.github.io/ai-showcase/resources/grammar-explainer-video-script-scene-plan-and-captions

## 29 October 2026 — Add Oxbridge News Reader as a new entry

- [x] Add S22, ‘Oxbridge News Reader’, as a new Interactive & Web-Based Materials entry, preserving all existing resources and linking to `https://ksloenglish.github.io/oxbridge-news-reader/` with ‘Open live website’.
- [x] Store the supplied Markdown guide and an authentic top-of-page live-site screenshot as versioned assets; provide an accurate summary, useful alt text, top-aligned preview and complete line-wrapped copyable prompt. Treat the final showcase-import note as import instructions rather than classroom explanation.
- [x] Update catalogue, manifest and regression coverage for 22 resources, six interactive resources and six videos. Verify new desktop/mobile detail pages, source fidelity, prompt copying, live-site/guide links, filters, page-top navigation, anchors, keyboard focus, reduced motion, accessibility and no horizontal overflow as applicable.
- [x] Run relevant/full tests, `pnpm check`, `pnpm verify:assets`, `VITE_BASE_PATH=/ai-showcase/ pnpm build`, commit and push `main` using `pnpm release:github`, wait for successful Pages deployment and live browser regression checks, then mark complete and re-read this task list. Keep the GitHub-only source of truth; do not use retired Manus projects, checkpoints, backups, importers or `/admin`.

### Local validation

Fifteen Vitest tests across three files, TypeScript, 54 catalogue assets plus four site assets, the production build and the complete browser suite passed. Desktop/mobile S22 views were captured and inspected. The screenshot is a 1280 × 720 capture of the live News Desk at page top, encoded losslessly as WebP with identical pixels. The guide remains byte-for-byte identical to the supplied file, SHA-256 `d9c195ba4cec07218277e258ee60df5996da8f05c20a761112ff66d5f62aa7c7`. The parser omits only the exact showcase-import note from visible explanation and retains other classroom guidance and the full prompt. Test-only fixes distinguish raw-guide/public headings, scope homepage counts to the category tile, and release prompt focus before screenshot capture. No existing resources, public navigation or visual design were changed.

### Public release evidence

Content commit `834f4c6fde628281fba9e8307f68300053fcac7d` was pushed to `main` with message `feat: add Oxbridge News Reader resource S22`. GitHub Pages deployment [40791104489](https://github.com/ksloenglish/ai-showcase/actions/runs/40791104489) succeeded. The complete live regression suite then passed, including S22’s exact copied prompt, canonical live-site action, static top-aligned preview, import-note display boundary, six-resource Interactive filter and page-top restoration. Existing Video, download, navigation, anchor, keyboard, reduced-motion, desktop/tablet/mobile accessibility and overflow checks passed. Live screenshots were captured outside the repository. The completed task record is a documentation-only follow-up; public application content remains this verified release.

S22: https://ksloenglish.github.io/ai-showcase/resources/oxbridge-news-reader

## 31 October 2026 — Update S02–S04 sample PDFs

- [x] Replace the published sample PDFs for S02, S03 and S04 with the three user-supplied files, preserving the source files byte-for-byte as versioned static assets and retaining the existing resource guides, catalogue records and actions unless a verified asset reference must change.
- [x] Refresh each affected static preview from page one where the sample content differs, preserving all page content and using accurate alt text; update the manifest, asset verification and targeted regression coverage as required.
- [x] Verify all affected desktop/mobile resource detail pages, labelled PDF-download links, previews, page-top navigation, keyboard focus, reduced motion, WCAG A/AA and no horizontal overflow as applicable.
- [x] Run relevant/full tests, `pnpm check`, `pnpm verify:assets`, `VITE_BASE_PATH=/ai-showcase/ pnpm build`, commit and push `main` using `pnpm release:github`, wait for successful Pages deployment and live browser regression checks, then mark complete and re-read this task list. Keep the GitHub-only source of truth; do not use retired Manus projects, checkpoints, backups, importers or `/admin`.

### Local validation

S02, S03 and S04 sample PDFs were copied byte-for-byte from the user-supplied files and published under fresh content-hash filenames: `1ba8cff2`, `19a7abce` and `cbd572d5`. Page-one previews were rendered directly at 150 DPI without cropping or added material, then displayed top-centred with `object-fit: contain` so the full A4 page remains visible in archive cards and detail pages. Superseded public sample and preview versions were removed; Git history retains them. Eighteen Vitest tests across three files, TypeScript, static assets (54 catalogue plus four site assets), production build and the complete desktop/tablet/mobile browser suite passed. The browser suite now verifies the exact S02–S04 preview/download URLs, `download` attributes, no external-link attributes, full-page preview fit, archive-filter persistence and page-top restoration, as well as WCAG and horizontal-overflow checks.

### Public release evidence

Content commit `5b638d810b10e9e65b3b3ec3926147129f2a3872` was pushed to `main` with message `feat: update S02 to S04 PDF examples`. GitHub Pages deployment [41159097129](https://github.com/ksloenglish/ai-showcase/actions/runs/41159097129) succeeded. The complete live browser suite then passed, including exact S02–S04 content-addressed PDF and preview URLs, direct-download actions, full-page A4 preview fitting, text-based filter restoration, page-top navigation, keyboard focus, reduced motion, existing resource prompt checks, desktop/tablet/mobile WCAG and horizontal-overflow checks. Live screenshots were captured outside the repository. This completed task record is a documentation-only follow-up; the updated examples remain this verified public release.

S02: https://ksloenglish.github.io/ai-showcase/resources/dse-news-article-cloze-exercise

S03: https://ksloenglish.github.io/ai-showcase/resources/dse-news-fact-sheet-cloze-exercise

S04: https://ksloenglish.github.io/ai-showcase/resources/dse-news-article-proofreading-exercise

## 31 October 2026 — Match S02–S04 thumbnails to the established paper-stage format

- [x] Replace the current full-page-only S02–S04 preview images with new versioned thumbnails that match the existing text-based paper-stage format: warm-paper canvas, layered sheets on the left and the complete updated first PDF page on the right. Do not alter the three newly supplied PDF downloads.
- [x] Preserve the complete source-page content within each thumbnail without cropping or content edits; remove the temporary direct-page preview variants, retain accurate alt text and restore standard cover fitting so cards and detail previews match S01/S05 and the established text-based archive.
- [x] Update catalogue references, manifest, source-fidelity and browser regression coverage; verify desktop/mobile cards and detail pages, filtered navigation, download links, top-centred previews, page-top navigation, keyboard focus, reduced motion, WCAG A/AA and no horizontal overflow as applicable.
- [x] Run relevant/full tests, `pnpm check`, `pnpm verify:assets`, `VITE_BASE_PATH=/ai-showcase/ pnpm build`, commit and push `main` using `pnpm release:github`, wait for successful Pages deployment and live browser regression checks, then mark complete and re-read this task list. Keep the GitHub-only source of truth; do not use retired Manus projects, checkpoints, backups, importers or `/admin`.

### Local validation

The three approved source PDF pages remain unchanged. Their first pages are proportionally rendered in new 1600 × 1000 paper-stage thumbnails: the recovered pre-update text-based artwork supplies the warm-paper canvas, layered left sheets, shadow, spacing and cyan/lime accents, while the complete new page is placed on the right with no cropping or textual/content edits. The temporary direct-page WebP versions were removed, and standard shared `cover` fitting was restored. Eighteen Vitest tests across three files, TypeScript, static assets (54 catalogue plus four site assets), production build and the complete desktop/tablet/mobile browser suite passed. New browser assertions check each versioned preview and PDF URL, standard 16:10 cover geometry, top-centred previews, direct-download action, filter restoration, page-top navigation, WCAG and horizontal-overflow behaviour.

### Public release evidence

Content commit `1c82d83951e732aac59cd261ee8a8e1be048edd7` was pushed to `main` with message `fix: restore S02 to S04 paper-stage thumbnails`. GitHub Pages deployment [41160033748](https://github.com/ksloenglish/ai-showcase/actions/runs/41160033748) succeeded. The complete live browser suite then passed, including the S02–S04 versioned preview and direct-download URLs, shared 16:10 cover-stage geometry, top-centred preview placement, filter restoration, page-top navigation, keyboard focus, reduced motion, existing prompt checks, desktop/tablet/mobile WCAG and horizontal-overflow checks. The corrected desktop and mobile screenshots were reviewed outside the repository. This completed task record is a documentation-only follow-up; the visual correction remains this verified public release.

## 31 October 2026 — Update the showcase skill for consistent future thumbnails

- [x] Update the local `ai-resource-showcase-webapp` skill so future PDF-based resource thumbnails follow the established text-based paper-stage format by default, while preserving full source-page content and routing exceptional visual changes correctly. Validate the skill update and preserve the published website unchanged except for the required task record and its GitHub Pages release.

### Skill update record

Added `references/pdf-paper-stage-thumbnails.md` and linked it from the core asset-preparation step in `ai-resource-showcase-webapp/SKILL.md`. The new targeted standard tells future agents to preserve the established same-category thumbnail language, use the approved 1600 × 1000 warm-paper stage, place a complete proportional page-one render on the right, version preview URLs, retain standard 16:10 `cover`/top-centre display and validate exact assets, downloads and desktop/mobile geometry. It makes clear that the stage is conditional on an existing approved paper-stage convention and that user-supplied screenshots remain untouched. `quick_validate.py` reported the skill valid; the 98-line main skill and 20-line reference remain concise. This local skill update does not alter public resource content.

## 18 December 2026 — Refresh Interactive resource screenshots

- [x] Refresh the six Interactive resource previews from the current public live pages at page top, keeping the established screenshot format, original guides, sample links, titles, order and category. Inspect every capture; do not publish login/error/loading pages or private data. Preserve approved previews and report any resource that cannot be recaptured safely.
- [x] Store successful screenshots under new versioned repository asset URLs, update manifest metadata and accurate alt text, and add targeted catalogue/browser regression coverage for changed cards and detail pages.
- [x] Verify desktop/mobile Interactive archive and affected detail pages, live links, top-centred previews, filters, navigation, focus, reduced motion, accessibility and overflow; run tests, `pnpm check`, `pnpm verify:assets`, `VITE_BASE_PATH=/ai-showcase/ pnpm build`, release main through `pnpm release:github`, wait for successful deploy-pages.yml and live browser regression, then complete and re-read this record.

### Capture and asset record

Inspected all six Interactive resources. Five public sites were recaptured in clean browser sessions at page top after their fonts, images and content loaded: S12 Vocabulary Revision, S13 Four-Option Vocabulary Practice, S14 Grammar Challenge, S15 SolidMemory Leaderboards and S22 Oxbridge News Reader. The captures show their actual December 2026 pages, including the redesigned vocabulary and grammar sites and current public leaderboard/news content. S15's existing action URL redirects to the intended public `https://ksloenglish.github.io/smem-board/`; its original link is preserved and the final capture source is recorded in the manifest.

S16's Gemini link redirected to the signed-out homepage. Its approved interview screenshot is retained byte-for-byte; no sign-in page or fabricated conversation is published. The teacher was offered the option to supply an authentic updated screenshot.

The five new 1280-pixel-wide previews use lossless WebP and date-and-content-hash filenames; an exact decoded-pixel comparison confirms no source-capture pixels changed during conversion. Their provenance, dimensions, byte sizes and SHA-256 hashes are registered in the manifest. The original guides, action URLs, labels, resource order, tags and non-Interactive materials (including S02–S04 paper-stage previews) are unchanged. Explicit preview-ratio metadata retains existing 16:10 geometry (S22 remains 16:9) and top-aligns the Interactive detail previews. README guidance now reflects the GitHub-only release contract and authentic screenshot refresh procedure.

All 25 Vitest tests, TypeScript, static assets (54 catalogue and four site assets), production build and whitespace checks passed. Source-fidelity fixtures cover every Interactive guide, screenshot and action; the browser suite now checks all six archive cards at desktop/tablet/mobile widths and all six detail pages at desktop/mobile widths, including exact image URLs, decoded dimensions and hashes, top-centred fitting, preview ordering, filtered navigation, prompt copying and keyboard focus. The complete local browser suite passed, including WCAG and horizontal-overflow checks, existing PDF/video coverage and route fallback. Desktop and mobile review screenshots were inspected outside the repository. At that stage, the Pages deployment and live browser verification remained pending.

### First public deployment and validation hold

Content commit `a9adf091f3962b3d29237f66beb6b3cd5d871e66` reached `main`; [GitHub Pages run 50125213532](https://github.com/ksloenglish/ai-showcase/actions/runs/50125213532) succeeded. The first live regression run caught S14's image failing to load in the desktop archive, although the same asset passed exact byte/hash fetch checks and loaded on the desktop detail, tablet archive and mobile views. An independent fresh public download had the expected SHA-256 and decoded to 1280 × 800. Completion remained on hold pending a clean full live browser run; no assertion was removed or relaxed.

### Verified public release

The unchanged complete live browser suite passed on the subsequent fresh run, including all six Interactive archive previews at desktop/tablet/mobile widths, all six desktop/mobile detail flows, exact asset URLs/dimensions/bytes/SHA-256, preserved UTF-8 guide hashes, live/Gemini actions, top-centred preview geometry, DOM and visual ordering, filtered page-top navigation, complete prompt copying, keyboard focus, reduced motion, WCAG and no horizontal overflow. Existing homepage/About/anchor, S02–S04 PDF, six Video and Pages route-fallback checks also passed. The successful live desktop and mobile Interactive archive screenshots were visually reviewed. All requested work is complete with five refreshed public-site screenshots and the intentionally retained approved S16 Gemini preview. This completed task record is a documentation-only follow-up; no public preview pixels or resource links change in that follow-up.

### Final validation synchronisation

The documentation-only release `351ba031a31043661b39263f67d2a027522d238a` deployed successfully in [Pages run 50126872091](https://github.com/ksloenglish/ai-showcase/actions/runs/50126872091), but its live suite caught one non-zero archive-return scroll position. The first hypothesis was that the immediate page-top sample preceded the existing React route effect. A short bounded assertion wait was therefore tested without changing the public layout, preview pixels, guides or links. That hypothesis was superseded by the measured post-reset residual below; final verification remained pending during that investigation.

- [x] Synchronise the page-top regression assertion with the existing route effect using a short bounded wait; retain its strict final `scrollY <= 1` requirement, then run local/live browser suites and the required GitHub release checks.

- [x] Investigate and fix the underlying intermittent desktop archive-return scroll offset, since a bounded assertion wait alone did not resolve it; preserve the design and add focused Vitest coverage plus local and live browser regression before final release.

Both local and live rechecks with the bounded wait still found occasional non-zero archive-return positions. The earlier timing-only hypothesis proved insufficient; completion was reopened for the actual route-restoration investigation. Screenshots, guides and resource links remained unchanged.

### Confirmed scroll residual and locally verified fix

A focused real-browser trace reproduced a persistent two-pixel archive offset after navigating during native smooth scrolling: the route's instant reset ran, then a later scroll event ended at `scrollY = 2`. Waiting three seconds did not change it. The precise browser subsystem is not inferred from the trace. `ScrollToTop` now uses a layout effect and a small `restoreRouteScroll` helper that resets instantly before paint and in the next two animation frames only; cleanup cancels stale callbacks on route changes/unmount. It does not blur focus, alter global CSS, change anchors/category-query behaviour or introduce continual scroll forcing.

Four dependency-free Vitest tests cover manual history restoration, exact instant options, simulated residual movement, bounded two-frame scheduling and stale-callback cancellation. All 29 tests, TypeScript, assets and production build passed. The previously failing S13/S22 interrupted-scroll returns were repeated in a real browser with no preparatory blur; all samples at immediate, 100 ms, 500 ms and three seconds stayed at zero. The complete local browser suite also passed without screenshot-induced focus changes. The page-top assertion retains `scrollY <= 1` and now checks stability through the bounded correction frames. At that stage, public deployment and final live validation of this production fix remained pending.

### Final verified completion

Production-fix commit `96fa6d852f0b31ca2d9813c647e75e9ea453652e` was pushed to `main`. [Pages deployment 50129629862](https://github.com/ksloenglish/ai-showcase/actions/runs/50129629862) succeeded, and `pnpm release:github` completed with the full strict live desktop/tablet/mobile browser suite passing without screenshot-induced focus changes. It included all six Interactive archive previews and all desktop/mobile detail flows, every exact asset and guide check, live/Gemini actions, prompt copying, stable page-top restoration, anchors, keyboard focus, reduced motion, WCAG, overflow, existing PDF/video resources and Pages route fallback.

A separate subsequent live diagnostic repeated the previously failing S13/S22 interrupted-smooth-scroll archive returns twice each; every sampled position stayed at zero through three seconds. Five public-site screenshots are refreshed, the approved protected S16 Gemini screenshot is intentionally retained, the established design and original resource guides/links are preserved, and the route-scroll residual is fixed. All requested tasks and reopened validation tasks are complete. This final ledger update is documentation-only and does not change public screenshot pixels, resource content or behaviour.
