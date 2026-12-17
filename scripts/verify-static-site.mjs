import { chromium } from "playwright-core";
import { createHash } from "node:crypto";
import { mkdir, readFile } from "node:fs/promises";
import { join, relative, resolve, sep } from "node:path";

const baseUrl = (process.env.STATIC_BASE_URL ?? "http://localhost:4173/ai-showcase").replace(/\/$/, "");
const projectRoot = resolve();
const screenshotDirInput = process.env.STATIC_SCREENSHOT_DIR?.trim();
let screenshotDir = null;

if (screenshotDirInput) {
  screenshotDir = resolve(screenshotDirInput);
  const relativeToProject = relative(projectRoot, screenshotDir);
  const isInsideProject = !relativeToProject || (!relativeToProject.startsWith(`..${sep}`) && relativeToProject !== "..");
  if (isInsideProject) {
    throw new Error("STATIC_SCREENSHOT_DIR must point outside the repository.");
  }
  await mkdir(screenshotDir, { recursive: true });
}

const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const failures = [];
const check = (condition, message) => {
  if (!condition) failures.push(message);
};

const expectedVideos = [
  {
    order: 19,
    slug: "illustrated-vocabulary-revision-video",
    title: "Illustrated Vocabulary Revision Video",
    shortTitle: "Illustrated Vocabulary Revision",
    guide: "illustrated-vocabulary-revision-video.md",
    videoUrl: "https://www.youtube.com/watch?v=QbvH6yuWpz0",
    promptNeedle: "Every picture must contain a clearly readable human participant",
    minimumPromptLength: 16_001,
  },
  {
    order: 20,
    slug: "essential-dse-paper-3-tips-revision-video",
    title: "Essential DSE Paper 3 Tips: Revision Video",
    shortTitle: "DSE Paper 3 Revision Tips",
    guide: "essential-dse-paper-3-tips-revision-video.md",
    videoUrl: "https://www.youtube.com/watch?v=nFwHOH04VM0",
    promptNeedle: "Match the closing to the greeting",
  },
  {
    order: 21,
    slug: "grammar-explainer-video-script-scene-plan-and-captions",
    title: "Grammar Explainer Video: Script, Scene Plan and Captions",
    shortTitle: "Grammar Explainer Video",
    guide: "grammar-explainer-video-script-scene-plan-and-captions.md",
    videoUrl: "https://www.youtube.com/watch?v=i1YILiniGcw",
    promptNeedle: "Both must have identical timings.",
  },
];

const interactivePreviewAlts = {
  "vocabulary-revision-website": "S2 Vocab Revision challenge setup with its cream-and-lime design, school-term and unit selectors, question counts and definition-language controls.",
  "four-option-vocabulary-practice-website": "Oxbridge Vocab Challenge setup with an Oxford architectural backdrop, vocabulary collections, word ranges, revision and exercise activities, and question counts.",
  "grammar-challenge-website": "S2 Grammar Challenge initial page with its floating-castle hero, school-term tabs and illustrated grammar quest cards.",
  "solidmemory-leaderboard-and-awards-website": "SolidMemory monthly S1 leaderboard for December 2026 with school branding, event and year-group navigation, date range and public ranking table.",
  "historical-interview-character-for-students": "Gemini conversation demonstrating a student interview with a custom historical character based on Alfonso Wong.",
  "oxbridge-news-reader": "Oxbridge News Reader News Desk with CEFR highlight controls, All Sources selection, Check for updates and current English news listings with HKT publication times.",
};
const expectedInteractivePreviews = JSON.parse(await readFile(new URL("./fixtures/interactive-previews.json", import.meta.url), "utf8"))
  .map(resource => ({ ...resource, previewAlt: interactivePreviewAlts[resource.slug] }));

const expectedInteractive = {
  ...expectedInteractivePreviews.find(resource => resource.order === 22),
  promptNeedle: "The browser must load only the published snapshot from the same site origin.",
  finalPromptLine: "If you cannot create the files, test the website, or publish it, say so clearly before claiming completion. Offer the closest useful alternative. Ask one focused question only if an essential detail is missing. Otherwise, proceed.",
  guideSections: [
    "What this makes",
    "What you need",
    "How to use it",
    "Copy-and-paste prompt",
    "Before you use the result with students",
    "If your AI assistant cannot make the file you want",
    "What you can change",
  ],
  visibleGuideSections: [
    "What this makes",
    "What you need",
    "How to use it",
    "Copy the tested prompt",
    "Before classroom use",
    "If your assistant cannot make the file",
    "What you can change",
  ],
  importOnlyHeading: "Note for adding this to the AI Resource Showcase",
};

const S02_PREVIEW_ASSET = "dse-news-article-cloze-exercise-preview_1ba8cff2-paper-stage.webp";
const S02_PDF_ASSET = "dse-news-article-cloze-exercise_1ba8cff2.pdf";
const S03_PREVIEW_ASSET = "dse-news-fact-sheet-cloze-exercise-preview_19a7abce-paper-stage.webp";
const S03_PDF_ASSET = "dse-news-fact-sheet-cloze-exercise_19a7abce.pdf";
const S04_PREVIEW_ASSET = "dse-news-article-proofreading-exercise-preview_cbd572d5-paper-stage.webp";
const S04_PDF_ASSET = "dse-news-article-proofreading-exercise_cbd572d5.pdf";

const expectedTextBasedPdfDownloads = [
  {
    order: 2,
    slug: "dse-news-article-cloze-exercise",
    previewAsset: S02_PREVIEW_ASSET,
    pdfAsset: S02_PDF_ASSET,
  },
  {
    order: 3,
    slug: "dse-news-fact-sheet-cloze-exercise",
    previewAsset: S03_PREVIEW_ASSET,
    pdfAsset: S03_PDF_ASSET,
  },
  {
    order: 4,
    slug: "dse-news-article-proofreading-exercise",
    previewAsset: S04_PREVIEW_ASSET,
    pdfAsset: S04_PDF_ASSET,
  },
];

const archiveUrl = category => `${baseUrl}/resources${category ? `?category=${category}` : ""}`;
const detailUrl = (slug, category = "") => `${baseUrl}/resources/${slug}${category ? `?category=${category}` : ""}`;
const expectedAssetUrl = filename => new URL(`assets/${filename}`, `${baseUrl}/`).href;
const expectedGuideUrl = filename => expectedAssetUrl(filename);
const resourceCard = (page, slug) => page.locator(`article.resource-card:has(a[href*="${slug}"])`);
const resourceCode = order => `S${String(order).padStart(2, "0")}`;

function resolvesToExpectedAsset(src, pageUrl, filename) {
  if (!src) return false;
  try {
    return new URL(src, pageUrl).href === expectedAssetUrl(filename);
  } catch {
    return false;
  }
}

function extractPromptFromGuide(markdown) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const promptHeading = lines.findIndex(line => /^##\s+Copy-and-paste prompt\s*$/.test(line));
  if (promptHeading < 0) return "";

  const body = [];
  for (const line of lines.slice(promptHeading + 1)) {
    if (/^##\s+.+$/.test(line)) break;
    body.push(line);
  }

  const sectionBody = body.join("\n").trim();
  const fenced = sectionBody.match(/```(?:text)?\s*\n([\s\S]*?)\n```/i);
  return (fenced?.[1] ?? sectionBody).trim();
}

function isTopCenter(objectPosition) {
  return /^(?:50%|center)\s+(?:0%|top)$/.test(objectPosition.trim());
}

async function audit(page) {
  const axeIsAvailable = await page.evaluate(() => Boolean(window.axe));
  if (!axeIsAvailable) {
    await page.addScriptTag({ path: resolve("node_modules/axe-core/axe.min.js") });
  }
  const results = await page.evaluate(async () => window.axe.run());
  check(results.violations.length === 0, `WCAG violations on ${page.url()}: ${results.violations.map(item => item.id).join(", ")}`);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  check(!overflow, `Horizontal overflow on ${page.url()}`);
}

async function saveScreenshot(page, filename) {
  if (!screenshotDir) return;
  await page.evaluate(async () => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    window.scrollTo({ top: 0, behavior: "instant" });
    await new Promise(resolve => requestAnimationFrame(resolve));
    window.scrollTo({ top: 0, behavior: "instant" });
  });
  await page.waitForFunction(() => window.scrollY <= 1);
  await page.screenshot({ path: join(screenshotDir, filename), fullPage: true });
}

async function installClipboardCapture(page) {
  await page.addInitScript(() => {
    Object.defineProperty(window, "__staticSiteCopiedPrompt", {
      configurable: true,
      writable: true,
      value: null,
    });
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async text => {
          window.__staticSiteCopiedPrompt = String(text);
        },
      },
    });
  });
}

async function checkAtPageTop(page, label) {
  // Wait for the route reset, then verify the top remains stable through its
  // bounded frame corrections. A genuine failure still fails within this bound.
  await page.waitForFunction(() => window.scrollY <= 1, null, { timeout: 3_000 }).catch(() => {});
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const scrollY = await page.evaluate(() => window.scrollY);
  check(scrollY <= 1, `${label} did not restore the page to the top.`);
}

async function checkVideoCard(page, video, viewportLabel) {
  const card = resourceCard(page, video.slug);
  const cardCount = await card.count();
  check(cardCount === 1, `${viewportLabel} archive does not show exactly one ${resourceCode(video.order)} card.`);
  if (cardCount !== 1) return;

  check((await card.locator(".resource-code").textContent())?.trim() === resourceCode(video.order), `${viewportLabel} ${video.title} card does not show ${resourceCode(video.order)}.`);
  check((await card.getByRole("heading").textContent())?.trim() === video.shortTitle, `${viewportLabel} ${video.title} card title is incorrect.`);
  check((await card.locator("a").getAttribute("href"))?.endsWith(`/${video.slug}?category=video`), `${viewportLabel} ${video.title} card does not retain the Video filter.`);
  check((await card.locator(".resource-card-media img").getAttribute("alt"))?.trim().length > 0, `${viewportLabel} ${video.title} card preview has no useful alt text.`);
  const objectPosition = await card.locator(".resource-card-media img").evaluate(image => getComputedStyle(image).objectPosition);
  check(isTopCenter(objectPosition), `${viewportLabel} ${video.title} card preview is not object-positioned at top center.`);
  const cardRatio = await card.locator(".resource-card-media").evaluate(element => element.clientWidth / element.clientHeight);
  check(Math.abs(cardRatio - 16 / 9) < 0.02, `${viewportLabel} ${video.title} card crops its 16:9 thumbnail.`);
}

async function fetchStaticAsset(page, url, { utf8 = false } = {}) {
  const asset = await page.evaluate(async ({ url, utf8 }) => {
    const response = await fetch(url);
    const bytes = new Uint8Array(await response.arrayBuffer());
    const chunks = [];
    for (let offset = 0; offset < bytes.length; offset += 32_768) {
      chunks.push(String.fromCharCode(...bytes.subarray(offset, offset + 32_768)));
    }
    return {
      ok: response.ok,
      status: response.status,
      url: response.url,
      base64: btoa(chunks.join("")),
      markdown: utf8 ? new TextDecoder("utf-8", { fatal: true }).decode(bytes) : null,
    };
  }, { url, utf8 });
  const bytes = Buffer.from(asset.base64, "base64");
  return { ...asset, bytes: bytes.length, sha256: createHash("sha256").update(bytes).digest("hex") };
}

async function checkInteractivePreview(page, preview, geometry, interactive, label) {
  const previewCount = await preview.count();
  check(previewCount === 1, `${label} does not expose exactly one preview image.`);
  if (previewCount !== 1) return;
  await preview.waitFor({ state: "visible" });
  await preview.scrollIntoViewIfNeeded();
  const previewSrc = await preview.getAttribute("src");
  check(resolvesToExpectedAsset(previewSrc, page.url(), interactive.preview), `${label} preview does not use its exact fixture asset URL.`);
  const image = await preview.evaluate(async element => {
    let decoded = false;
    try {
      await element.decode();
      decoded = true;
    } catch {
      // Report a broken or undecodable image alongside the other regressions.
    }
    const style = getComputedStyle(element);
    return {
      decoded,
      complete: element.complete,
      width: element.naturalWidth,
      height: element.naturalHeight,
      currentSrc: element.currentSrc,
      alt: element.getAttribute("alt"),
      objectFit: style.objectFit,
      objectPosition: style.objectPosition,
    };
  });
  check(image.decoded && image.complete && image.width > 0 && image.height > 0, `${label} preview is not complete, non-empty and decoded.`);
  check(image.width === interactive.previewWidth && image.height === interactive.previewHeight, `${label} preview natural dimensions do not match ${interactive.previewWidth}×${interactive.previewHeight}.`);
  check(image.currentSrc === expectedAssetUrl(interactive.preview), `${label} decoded preview does not use its exact fixture URL.`);
  check(Boolean(image.alt?.trim()) && image.alt === interactive.previewAlt, `${label} preview does not retain its complete, correct alt text.`);
  check(image.objectFit === "cover", `${label} preview does not use object-fit: cover.`);
  check(isTopCenter(image.objectPosition), `${label} preview is not object-positioned at top centre.`);
  const ratio = await geometry.evaluate(element => element.clientWidth / element.clientHeight);
  check(Math.abs(ratio - interactive.previewAspectRatio) < 0.02, `${label} preview does not retain its ${interactive.order === 22 ? "16:9" : "16:10"} geometry.`);

  if (previewSrc) {
    const assetUrl = new URL(previewSrc, page.url()).href;
    const asset = await fetchStaticAsset(page, assetUrl);
    check(asset.ok, `${label} preview fetch failed with HTTP ${asset.status}.`);
    check(asset.url === expectedAssetUrl(interactive.preview), `${label} preview fetch did not retain its exact fixture URL.`);
    check(asset.bytes === interactive.previewBytes, `${label} fetched preview byte length does not match the fixture.`);
    check(asset.sha256 === interactive.previewSha256, `${label} fetched preview SHA-256 does not match the fixture.`);
  }
}

async function checkInteractiveCard(page, interactive, viewportLabel) {
  const card = resourceCard(page, interactive.slug);
  const cardCount = await card.count();
  check(cardCount === 1, `${viewportLabel} archive does not show exactly one ${resourceCode(interactive.order)} card.`);
  if (cardCount !== 1) return;

  check((await card.locator(".resource-code").textContent())?.trim() === resourceCode(interactive.order), `${viewportLabel} ${interactive.title} card does not show ${resourceCode(interactive.order)}.`);
  check((await card.getByRole("heading").textContent())?.trim() === interactive.shortTitle, `${viewportLabel} ${interactive.title} card title is incorrect.`);
  check((await card.locator("a").getAttribute("href"))?.endsWith(`/${interactive.slug}?category=${interactive.category}`), `${viewportLabel} ${interactive.title} card does not retain the Interactive filter.`);

  await checkInteractivePreview(page, card.locator(".resource-card-media img"), card.locator(".resource-card-media"), interactive, `${viewportLabel} ${interactive.title} archive card`);
}

function checkTextBasedPdfFixtures(resources) {
  for (const resource of resources) {
    const code = resourceCode(resource.order);
    check(resource.previewAsset !== "TODO_PARENT_REPLACE", `${code} preview fixture must replace TODO_PARENT_REPLACE with its exact content-addressed filename.`);
    check(resource.pdfAsset !== "TODO_PARENT_REPLACE", `${code} PDF fixture must replace TODO_PARENT_REPLACE with its exact content-addressed filename.`);
  }
}

async function checkTextBasedPdfDetail(page, resource, viewportLabel) {
  const code = resourceCode(resource.order);
  const detailLocation = new URL(page.url());
  check(detailLocation.pathname.endsWith(`/resources/${resource.slug}`), `${viewportLabel} ${code} did not remain on its rendered detail page.`);
  check(detailLocation.searchParams.get("category") === "text-based", `${viewportLabel} ${code} detail navigation did not retain the Text-based filter.`);
  check((await page.locator(".resource-detail-code").textContent())?.trim() === code, `${viewportLabel} ${code} detail page does not show ${code}.`);

  const previewImage = page.locator(".resource-preview-stage img");
  const previewCount = await previewImage.count();
  check(previewCount === 1, `${viewportLabel} ${code} detail page does not expose exactly one preview image.`);
  if (previewCount === 1) {
    await previewImage.waitFor({ state: "visible" });
    const previewSrc = await previewImage.getAttribute("src");
    check(resolvesToExpectedAsset(previewSrc, page.url(), resource.previewAsset), `${viewportLabel} ${code} detail preview does not use its exact fixture asset URL.`);
    check((await previewImage.getAttribute("alt"))?.trim().length > 0, `${viewportLabel} ${code} detail preview has no useful alt text.`);
    const previewStyle = await previewImage.evaluate(image => ({ objectFit: getComputedStyle(image).objectFit, objectPosition: getComputedStyle(image).objectPosition }));
    check(previewStyle.objectFit === "cover", `${viewportLabel} ${code} detail preview does not use the shared paper-stage cover treatment.`);
    check(isTopCenter(previewStyle.objectPosition), `${viewportLabel} ${code} detail preview is not object-positioned at top center.`);
    const detailRatio = await previewImage.evaluate(image => image.clientWidth / image.clientHeight);
    check(Math.abs(detailRatio - 16 / 10) < 0.02, `${viewportLabel} ${code} detail preview does not retain the standard paper-stage geometry.`);
  }

  const download = page.getByRole("link", { name: "PDF sample", exact: true });
  const downloadCount = await download.count();
  check(downloadCount === 1, `${viewportLabel} ${code} does not expose exactly one PDF sample download link.`);
  if (downloadCount === 1) {
    const downloadHref = await download.getAttribute("href");
    check(resolvesToExpectedAsset(downloadHref, page.url(), resource.pdfAsset), `${viewportLabel} ${code} PDF sample does not use its expected fixture asset URL.`);
    check((await download.getAttribute("download")) !== null, `${viewportLabel} ${code} PDF sample link is missing its download attribute.`);
    check((await download.getAttribute("target")) === null, `${viewportLabel} ${code} PDF sample link must not set an external target.`);
    check((await download.getAttribute("rel")) === null, `${viewportLabel} ${code} PDF sample link must not set an external rel attribute.`);
  }
}

async function checkTextBasedPdfDownloadFlow(page, resources, viewportLabel, screenshotFilename) {
  for (const [index, resource] of resources.entries()) {
    const code = resourceCode(resource.order);
    await page.goto(archiveUrl("text-based"), { waitUntil: "networkidle" });
    if (index === 0) await audit(page);

    const card = resourceCard(page, resource.slug);
    const cardCount = await card.count();
    check(cardCount === 1, `${viewportLabel} Text-based archive does not show exactly one ${code} card.`);
    if (cardCount !== 1) continue;

    const cardLink = card.locator("a").first();
    check((await cardLink.getAttribute("href"))?.endsWith(`/resources/${resource.slug}?category=text-based`), `${viewportLabel} ${code} Text-based archive card does not retain the Text-based filter.`);
    const cardPreview = card.locator(".resource-card-media img");
    check(resolvesToExpectedAsset(await cardPreview.getAttribute("src"), page.url(), resource.previewAsset), `${viewportLabel} ${code} archive preview does not use its exact fixture asset URL.`);
    check((await cardPreview.getAttribute("alt"))?.trim().length > 0, `${viewportLabel} ${code} archive preview has no useful alt text.`);
    const cardPreviewStyle = await cardPreview.evaluate(image => ({ objectFit: getComputedStyle(image).objectFit, objectPosition: getComputedStyle(image).objectPosition }));
    check(cardPreviewStyle.objectFit === "cover", `${viewportLabel} ${code} archive preview does not use the shared paper-stage cover treatment.`);
    check(isTopCenter(cardPreviewStyle.objectPosition), `${viewportLabel} ${code} archive preview is not object-positioned at top center.`);
    const cardRatio = await card.locator(".resource-card-media").evaluate(element => element.clientWidth / element.clientHeight);
    check(Math.abs(cardRatio - 16 / 10) < 0.02, `${viewportLabel} ${code} archive preview does not retain the standard paper-stage geometry.`);
    await cardLink.scrollIntoViewIfNeeded();
    await cardLink.click();
    await page.waitForLoadState("networkidle");
    await page.waitForFunction(
      ({ slug, category }) => window.location.pathname.endsWith(`/resources/${slug}`) && new URLSearchParams(window.location.search).get("category") === category,
      { slug: resource.slug, category: "text-based" },
    );
    await checkAtPageTop(page, `${viewportLabel} ${code} Text-based archive card navigation`);
    await checkTextBasedPdfDetail(page, resource, viewportLabel);
    await audit(page);
  }

  await checkAtPageTop(page, `${viewportLabel} S02–S04 PDF sample screenshot`);
  await saveScreenshot(page, screenshotFilename);
}

async function waitForGuideResponse(page, resource) {
  const guideUrl = expectedGuideUrl(resource.guide);
  const response = await page.waitForResponse(
    candidate => candidate.url() === guideUrl && candidate.request().resourceType() === "fetch",
    { timeout: 15_000 },
  );
  check(response.ok(), `${resource.title} guide did not load from ${guideUrl}.`);
  // Match the application's native UTF-8 decoding; some CDP response-text
  // transports return non-ASCII Markdown as a binary/Latin-1 string.
  const guide = await fetchStaticAsset(page, guideUrl, { utf8: true });
  check(guide.ok, `${resource.title} guide fetch failed with HTTP ${guide.status}.`);
  check(guide.url === guideUrl, `${resource.title} fetched guide did not retain its exact static URL.`);
  if (resource.guideSha256) {
    check(guide.sha256 === resource.guideSha256, `${resource.title} preserved UTF-8 guide SHA-256 does not match the fixture.`);
  }
  return { guideUrl, markdown: guide.markdown };
}

async function checkPromptPanel(page, resource, expectedPrompt, viewportLabel) {
  const promptCode = page.locator(".prompt-code");
  const promptPre = promptCode.locator("pre");
  await promptPre.waitFor({ state: "visible" });
  await page.waitForFunction(() => Boolean(document.querySelector(".prompt-code pre")?.textContent));

  const renderedPrompt = await promptPre.textContent();
  const lastLines = expectedPrompt.trimEnd().split("\n").slice(-2).join("\n");
  check(renderedPrompt === expectedPrompt, `${viewportLabel} ${resource.title} does not render the complete guide prompt exactly.`);
  check(renderedPrompt?.trimEnd().endsWith(lastLines), `${viewportLabel} ${resource.title} prompt omits or changes its final lines.`);
  check(renderedPrompt?.includes(resource.promptNeedle), `${viewportLabel} ${resource.title} prompt does not contain its distinctive instruction.`);
  if (resource.minimumPromptLength) {
    check(expectedPrompt.length >= resource.minimumPromptLength, `${resource.title} prompt should be longer than 16,000 characters.`);
  }

  const promptStyle = await promptPre.evaluate(element => ({
    whiteSpace: getComputedStyle(element).whiteSpace,
    wordBreak: getComputedStyle(element).wordBreak,
  }));
  check(promptStyle.whiteSpace === "pre-wrap" && promptStyle.wordBreak === "break-word", `${viewportLabel} ${resource.title} prompt does not wrap long lines.`);
  const promptDoesNotOverflow = await promptCode.evaluate(element => element.scrollWidth <= element.clientWidth + 1);
  check(promptDoesNotOverflow, `${viewportLabel} ${resource.title} prompt panel has horizontal overflow.`);
  check((await promptCode.getAttribute("tabindex")) === "0", `${viewportLabel} ${resource.title} prompt panel is not keyboard focusable.`);

  const copyButton = page.getByRole("button", { name: "Copy prompt", exact: true });
  await copyButton.click();
  const copiedButton = page.getByRole("button", { name: "Copied", exact: true });
  await copiedButton.waitFor({ state: "visible" });
  const copiedPrompt = await page.evaluate(() => window.__staticSiteCopiedPrompt);
  check(copiedPrompt === expectedPrompt, `${viewportLabel} ${resource.title} copied prompt is not the complete exact guide prompt.`);

  await copiedButton.focus();
  await page.keyboard.press("Tab");
  const promptHasKeyboardFocus = await promptCode.evaluate(element => document.activeElement === element);
  check(promptHasKeyboardFocus, `${viewportLabel} ${resource.title} prompt panel is skipped by keyboard focus.`);
}

async function checkVideoDetail(page, video, guideResponse, viewportLabel, { mobile = false } = {}) {
  const { guideUrl, markdown } = await guideResponse;
  const expectedPrompt = extractPromptFromGuide(markdown);
  check(markdown.includes("## Copy-and-paste prompt"), `${video.title} guide at ${guideUrl} has no Copy-and-paste prompt section.`);
  check(expectedPrompt.length > 0, `${video.title} guide at ${guideUrl} has no extractable prompt.`);
  check(expectedPrompt.includes(video.promptNeedle), `${video.title} guide at ${guideUrl} does not contain its distinctive instruction.`);
  check(new URL(page.url()).pathname.endsWith(`/resources/${video.slug}`), `${viewportLabel} ${video.title} did not remain on its rendered detail page while checking the guide.`);

  const title = page.locator(".resource-detail-hero h1");
  check((await title.textContent())?.trim() === video.title, `${viewportLabel} ${video.title} detail page did not load.`);
  check((await page.locator(".resource-detail-code").textContent())?.trim() === resourceCode(video.order), `${viewportLabel} ${video.title} detail page does not show ${resourceCode(video.order)}.`);

  const preview = page.locator(".resource-preview-stage");
  const previewImage = preview.locator("img");
  await previewImage.waitFor({ state: "visible" });
  check((await previewImage.getAttribute("src"))?.includes("/assets/"), `${viewportLabel} ${video.title} preview does not resolve from a static local asset.`);
  const previewPosition = await previewImage.evaluate(image => getComputedStyle(image).objectPosition);
  check(isTopCenter(previewPosition), `${viewportLabel} ${video.title} detail preview is not object-positioned at top center.`);
  const detailRatio = await previewImage.evaluate(image => image.clientWidth / image.clientHeight);
  check(Math.abs(detailRatio - 16 / 9) < 0.02, `${viewportLabel} ${video.title} detail crops its 16:9 thumbnail.`);
  const previewPrecedesExplanation = await preview.evaluate(element => {
    const heading = document.querySelector(".resource-detail-hero h1");
    return Boolean(heading && (element.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING));
  });
  check(previewPrecedesExplanation, `${viewportLabel} ${video.title} preview is not before its explanation in the detail structure.`);
  if (mobile) {
    const [previewBox, titleBox] = await Promise.all([preview.boundingBox(), title.boundingBox()]);
    check(Boolean(previewBox && titleBox && previewBox.y + previewBox.height <= titleBox.y), `${viewportLabel} ${video.title} preview is not above its explanation.`);
  } else {
    const [previewBox, titleBox] = await Promise.all([preview.boundingBox(), title.boundingBox()]);
    check(Boolean(previewBox && titleBox && previewBox.y <= titleBox.y), `${viewportLabel} ${video.title} preview is not top-aligned before its explanation.`);
  }

  const action = page.getByRole("link", { name: "Watch video", exact: true });
  check((await action.getAttribute("href")) === video.videoUrl, `${viewportLabel} ${video.title} action does not use its canonical YouTube URL.`);
  check((await action.getAttribute("target")) === "_blank", `${viewportLabel} ${video.title} video action does not open in a new tab.`);
  check((await action.getAttribute("rel")) === "noreferrer", `${viewportLabel} ${video.title} video action does not use safe external-link rel attributes.`);

  await checkPromptPanel(page, video, expectedPrompt, viewportLabel);
}

async function checkInteractiveDetail(page, interactive, guideResponse, viewportLabel, { mobile = false } = {}) {
  const { guideUrl, markdown } = await guideResponse;
  const expectedPrompt = extractPromptFromGuide(markdown);
  const promptNeedle = interactive.promptNeedle ?? expectedPrompt.split("\n")
    .map(line => line.trim())
    .filter(line => line.length >= 40 && !line.startsWith("#"))
    .sort((left, right) => right.length - left.length)
    .find(line => markdown.indexOf(line) === markdown.lastIndexOf(line));
  check(markdown.includes("## Copy-and-paste prompt"), `${interactive.title} guide at ${guideUrl} has no Copy-and-paste prompt section.`);
  for (const section of interactive.guideSections ?? []) {
    check(markdown.includes(`## ${section}`), `${interactive.title} raw guide at ${guideUrl} does not retain its ${section} section.`);
  }
  if (interactive.importOnlyHeading) {
    check(markdown.includes(`## ${interactive.importOnlyHeading}`), `${interactive.title} raw guide at ${guideUrl} does not retain its import-only note.`);
  }
  check(expectedPrompt.length > 0, `${interactive.title} guide at ${guideUrl} has no extractable prompt.`);
  check(Boolean(promptNeedle) && expectedPrompt.includes(promptNeedle), `${interactive.title} guide at ${guideUrl} does not contain a distinctive prompt instruction.`);
  if (interactive.finalPromptLine) {
    check(expectedPrompt.trimEnd().endsWith(interactive.finalPromptLine), `${interactive.title} guide at ${guideUrl} does not end with its required delivery fallback.`);
  }
  check(new URL(page.url()).pathname.endsWith(`/resources/${interactive.slug}`), `${viewportLabel} ${interactive.title} did not remain on its rendered detail page while checking the guide.`);
  check(new URL(page.url()).searchParams.get("category") === interactive.category, `${viewportLabel} ${interactive.title} detail navigation did not retain the Interactive filter.`);

  const title = page.locator(".resource-detail-hero h1");
  check((await title.textContent())?.trim() === interactive.title, `${viewportLabel} ${interactive.title} detail page did not load.`);
  check((await page.locator(".resource-detail-code").textContent())?.trim() === resourceCode(interactive.order), `${viewportLabel} ${interactive.title} detail page does not show ${resourceCode(interactive.order)}.`);
  for (const section of interactive.visibleGuideSections ?? []) {
    check((await page.getByRole("heading", { name: section, exact: true }).count()) === 1, `${viewportLabel} ${interactive.title} does not visibly render its ${section} section.`);
  }
  if (interactive.importOnlyHeading) {
    const visibleDetailText = await page.locator("main").innerText();
    check(!visibleDetailText.includes(interactive.importOnlyHeading), `${viewportLabel} ${interactive.title} visibly renders the import-only showcase note.`);
  }

  const preview = page.locator(".resource-preview-stage");
  const previewImage = preview.locator("img");
  await checkInteractivePreview(page, previewImage, previewImage, interactive, `${viewportLabel} ${interactive.title} detail`);
  const previewPrecedesExplanation = await preview.evaluate(element => {
    const heading = document.querySelector(".resource-detail-hero h1");
    return Boolean(heading && (element.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING));
  });
  check(previewPrecedesExplanation, `${viewportLabel} ${interactive.title} preview is not before its explanation in the detail structure.`);
  const [previewBox, titleBox, explanationBox] = await Promise.all([preview.boundingBox(), title.boundingBox(), title.locator("..").boundingBox()]);
  if (mobile) {
    check(Boolean(previewBox && titleBox && previewBox.y + previewBox.height <= titleBox.y), `${viewportLabel} ${interactive.title} preview is not above its explanation.`);
    check(Boolean(previewBox && explanationBox && previewBox.y + previewBox.height <= explanationBox.y), `${viewportLabel} ${interactive.title} mobile preview is not above the complete explanation.`);
  } else {
    check(Boolean(previewBox && titleBox && previewBox.y <= titleBox.y), `${viewportLabel} ${interactive.title} preview is not top-aligned before its explanation.`);
    check(Boolean(previewBox && explanationBox && Math.abs(previewBox.y - explanationBox.y) <= 1 && previewBox.x + previewBox.width <= explanationBox.x), `${viewportLabel} ${interactive.title} desktop preview and explanation are not top-aligned side by side.`);
  }

  const action = page.getByRole("link", { name: interactive.outputLabel, exact: true });
  const actionCount = await action.count();
  check(actionCount === 1, `${viewportLabel} ${interactive.title} does not expose exactly one ${interactive.outputLabel} action.`);
  if (actionCount === 1) {
    check((await action.textContent())?.trim() === interactive.outputLabel, `${viewportLabel} ${interactive.title} external action label does not match the fixture.`);
    check((await action.getAttribute("href")) === interactive.sampleUrl, `${viewportLabel} ${interactive.title} action does not use its canonical live-site URL.`);
    check((await action.getAttribute("target")) === "_blank", `${viewportLabel} ${interactive.title} live-site action does not open in a new tab.`);
    check((await action.getAttribute("rel")) === "noreferrer", `${viewportLabel} ${interactive.title} live-site action does not use safe external-link rel attributes.`);
    check((await action.getAttribute("download")) === null, `${viewportLabel} ${interactive.title} live-site or Gemini action incorrectly offers a download.`);
  }
  check((await page.getByRole("link", { name: "Watch video", exact: true }).count()) === 0, `${viewportLabel} ${interactive.title} incorrectly labels its live-site action as Watch video.`);

  await checkPromptPanel(page, { ...interactive, promptNeedle: promptNeedle ?? "" }, expectedPrompt, viewportLabel);
}

async function checkInteractiveArchiveState(page, viewportLabel) {
  const location = new URL(page.url());
  check(location.pathname.endsWith("/resources") && location.searchParams.get("category") === "interactive", `${viewportLabel} archive did not retain the Interactive filter URL.`);
  check((await page.locator("main").getByText(/resources shown/).first().textContent())?.trim() === "6 resources shown", `${viewportLabel} Interactive filter did not show six resources.`);
  check((await page.getByRole("button", { name: "Interactive", exact: true }).getAttribute("class"))?.includes("filter-chip-active"), `${viewportLabel} Interactive filter is not active.`);
  const cards = page.locator("article.resource-card");
  check((await cards.count()) === expectedInteractivePreviews.length, `${viewportLabel} Interactive archive does not contain exactly six cards.`);
  const codes = (await cards.locator(".resource-code").allTextContents()).map(text => text.trim());
  const titles = (await cards.getByRole("heading").allTextContents()).map(text => text.trim());
  check(JSON.stringify(codes) === JSON.stringify(expectedInteractivePreviews.map(resource => resourceCode(resource.order))), `${viewportLabel} Interactive archive resource codes or order do not match the fixture.`);
  check(JSON.stringify(titles) === JSON.stringify(expectedInteractivePreviews.map(resource => resource.shortTitle)), `${viewportLabel} Interactive archive titles or order do not match the fixture.`);
  const links = await cards.locator("a").evaluateAll(elements => elements.map(link => link.href));
  check(JSON.stringify(links) === JSON.stringify(expectedInteractivePreviews.map(resource => detailUrl(resource.slug, resource.category))), `${viewportLabel} Interactive archive resource URLs or order do not match the fixture.`);
}

async function checkInteractiveFlow(page, viewportLabel, { mobile = false, archiveOnly = false } = {}) {
  const screenshotPrefix = viewportLabel.toLowerCase();
  console.log(`${viewportLabel}: checking all six Interactive archive previews${archiveOnly ? " (archive only)" : " and detail flows"}…`);
  await page.goto(archiveUrl("interactive"), { waitUntil: "networkidle" });
  await checkAtPageTop(page, `${viewportLabel} Interactive archive navigation`);
  await checkInteractiveArchiveState(page, viewportLabel);
  for (const resource of expectedInteractivePreviews) {
    await checkInteractiveCard(page, resource, viewportLabel);
  }
  await saveScreenshot(page, `${screenshotPrefix}-interactive-archive.png`);
  await audit(page);
  if (archiveOnly) return;

  for (const [index, resource] of expectedInteractivePreviews.entries()) {
    const interactive = resource.order === 22 ? expectedInteractive : resource;
    const code = resourceCode(interactive.order);
    console.log(`${viewportLabel}: Interactive ${index + 1}/${expectedInteractivePreviews.length} — ${code} ${interactive.title}`);
    const card = resourceCard(page, interactive.slug);
    const cardCount = await card.count();
    check(cardCount === 1, `${viewportLabel} archive does not show exactly one ${code} card for detail navigation.`);
    if (cardCount !== 1) continue;
    const cardLink = card.locator("a").first();
    // Start from a scrolled archive even for its first card, so a stale scroll
    // position cannot accidentally pass the detail page-top check.
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForFunction(() => window.scrollY > 1);
    const guideResponse = waitForGuideResponse(page, interactive);
    await cardLink.evaluate(link => link.click());
    await page.waitForLoadState("networkidle");
    await page.waitForFunction(
      ({ slug, category }) => window.location.pathname.endsWith(`/resources/${slug}`) && new URLSearchParams(window.location.search).get("category") === category,
      { slug: interactive.slug, category: interactive.category },
    );
    await checkAtPageTop(page, `${viewportLabel} ${code} Interactive archive card navigation`);
    await checkInteractiveDetail(page, interactive, guideResponse, viewportLabel, { mobile });
    await saveScreenshot(page, `${screenshotPrefix}-${code.toLowerCase()}-${interactive.slug}.png`);
    await audit(page);

    const back = page.getByRole("link", { name: /Back to the archive/i });
    check((await back.count()) === 1, `${viewportLabel} ${code} detail does not expose exactly one Back to the archive link.`);
    const backHref = await back.getAttribute("href");
    check(Boolean(backHref) && new URL(backHref, page.url()).href === archiveUrl(interactive.category), `${viewportLabel} ${code} Back to the archive link does not retain the exact Interactive filter URL.`);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForFunction(() => window.scrollY > 1);
    await back.evaluate(link => link.click());
    await page.waitForFunction(category => window.location.pathname.endsWith("/resources") && new URLSearchParams(window.location.search).get("category") === category, interactive.category);
    await page.waitForLoadState("networkidle");
    await checkAtPageTop(page, `${viewportLabel} ${code} Back to the archive navigation`);
    await checkInteractiveArchiveState(page, `${viewportLabel} ${code} Back to the archive`);
  }
  await audit(page);
  console.log(`${viewportLabel}: Interactive regression flow complete.`);
}

async function openVideoDetail(page, video, viewportLabel, options = {}) {
  const guideResponse = waitForGuideResponse(page, video);
  await page.goto(detailUrl(video.slug, "video"), { waitUntil: "networkidle" });
  await checkAtPageTop(page, `${viewportLabel} ${video.title} detail navigation`);
  await checkVideoDetail(page, video, guideResponse, viewportLabel, options);
}

async function checkHomeAboutAndAnchor(page, viewportLabel, { mobile = false, reducedMotion = false } = {}) {
  await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
  await checkAtPageTop(page, `${viewportLabel} homepage navigation`);
  check((await page.locator("main h1").textContent())?.includes("AI Resource") && (await page.locator("main h1").textContent())?.includes("Showcase"), `${viewportLabel} homepage heading did not load.`);
  check((await page.getByRole("link", { name: /Browse 22 resources/i }).count()) === 1, `${viewportLabel} homepage does not report the 22-resource archive.`);
  const videoCategory = page.locator('a[href*="/resources?category=video"]');
  check((await videoCategory.count()) === 1 && (await videoCategory.textContent())?.includes("6 resources"), `${viewportLabel} homepage does not report six Video resources.`);
  const interactiveCategory = page.locator('a.category-index[href*="/resources?category=interactive"]');
  check((await interactiveCategory.count()) === 1 && (await interactiveCategory.textContent())?.includes("6 resources"), `${viewportLabel} homepage does not report six Interactive resources.`);

  await page.keyboard.press("Tab");
  const skipLinkFocused = await page.locator(".skip-link").evaluate(element => document.activeElement === element);
  check(skipLinkFocused, `${viewportLabel} skip link is not the first keyboard focus target.`);
  if (reducedMotion) {
    const animationName = await page.locator(".hero-enter").evaluate(element => getComputedStyle(element).animationName);
    check(animationName === "none", "Homepage hero animation runs despite reduced-motion preference.");
  }

  const howItWorks = page.getByRole("link", { name: "How it works", exact: true });
  check((await howItWorks.getAttribute("href")) === "#how-it-works", `${viewportLabel} homepage anchor link is incorrect.`);
  await howItWorks.click();
  await page.waitForFunction(() => window.location.hash === "#how-it-works" && (document.querySelector("#how-it-works")?.getBoundingClientRect().top ?? Infinity) < 150);
  check(new URL(page.url()).hash === "#how-it-works", `${viewportLabel} homepage anchor did not update the URL.`);
  const anchorGeometry = await page.evaluate(() => {
    const heading = document.querySelector("#how-it-works h2")?.getBoundingClientRect();
    const header = document.querySelector("header")?.getBoundingClientRect();
    return { headingTop: heading?.top, headingBottom: heading?.bottom, headerBottom: header?.bottom, viewportHeight: window.innerHeight };
  });
  check(anchorGeometry.headingTop !== undefined && anchorGeometry.headerBottom !== undefined && anchorGeometry.headingTop >= anchorGeometry.headerBottom && anchorGeometry.headingBottom <= anchorGeometry.viewportHeight, `${viewportLabel} sticky header obscures the anchor heading.`);
  await audit(page);

  let aboutLink;
  if (mobile) {
    await page.getByRole("button", { name: "Open navigation", exact: true }).click();
    const mobileNavigation = page.getByRole("navigation", { name: "Mobile navigation", exact: true });
    check((await mobileNavigation.count()) === 1, `${viewportLabel} mobile navigation did not open.`);
    aboutLink = mobileNavigation.getByRole("link", { name: "About", exact: true });
  } else {
    aboutLink = page.getByRole("navigation", { name: "Primary navigation", exact: true }).getByRole("link", { name: "About", exact: true });
  }
  await aboutLink.click();
  await page.waitForFunction(() => window.location.pathname.endsWith("/about"));
  await checkAtPageTop(page, `${viewportLabel} About navigation`);
  check((await page.locator("main h1").textContent())?.includes("Built in school."), `${viewportLabel} About page did not load.`);
  check((await page.getByRole("navigation", { name: "Primary navigation", exact: true, includeHidden: true }).getByRole("link", { name: "About", exact: true, includeHidden: true }).getAttribute("aria-current")) === "page", `${viewportLabel} About navigation item is not marked current.`);
  await audit(page);
}

try {
  checkTextBasedPdfFixtures(expectedTextBasedPdfDownloads);
  check(JSON.stringify(expectedInteractivePreviews.map(resource => resource.order)) === JSON.stringify([12, 13, 14, 15, 16, 22]), "Interactive fixture must retain all six resources in S12–S16, S22 order.");
  for (const resource of expectedInteractivePreviews) {
    check(Boolean(resource.previewAlt?.trim()), `${resourceCode(resource.order)} Interactive fixture has no exact preview alt expectation.`);
  }

  console.log("Desktop: checking existing homepage, general, PDF and Video coverage…");
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await desktop.newPage();
  await installClipboardCapture(page);

  await checkHomeAboutAndAnchor(page, "Desktop", { reducedMotion: true });

  await page.goto(archiveUrl("visual"), { waitUntil: "networkidle" });
  check((await page.locator("main").getByText(/resources shown/).first().textContent())?.trim() === "3 resources shown", "Visual filter did not show three resources.");
  check((await page.getByRole("button", { name: "Visual", exact: true }).getAttribute("class"))?.includes("filter-chip-active"), "Visual filter is not active.");
  check((await page.getByText("Manage resources", { exact: true }).count()) === 0, "Removed administration link remains visible.");
  check((await page.locator('a[href*="/admin"]').count()) === 0, "Removed administration route remains linked.");

  const firstCard = page.locator("article.resource-card a").first();
  check((await firstCard.getAttribute("href"))?.includes("/resources/") && (await firstCard.getAttribute("href"))?.endsWith("?category=visual"), "Filtered resource link does not retain the selected category.");
  await firstCard.click();
  await page.waitForLoadState("networkidle");
  check(new URL(page.url()).searchParams.get("category") === "visual", "Selected format was not retained on the detail page.");
  check((await page.locator(".resource-preview-stage img").getAttribute("src"))?.includes("/ai-showcase/assets/"), "Resource preview does not resolve from a static local asset.");
  await page.getByRole("link", { name: /Back to the archive/i }).click();
  await page.waitForLoadState("networkidle");
  check(new URL(page.url()).searchParams.get("category") === "visual", "Return to archive did not restore the selected format.");
  check((await page.locator("main").getByText(/resources shown/).first().textContent())?.trim() === "3 resources shown", "Return to archive did not restore the Visual filter.");
  await audit(page);

  await checkTextBasedPdfDownloadFlow(page, expectedTextBasedPdfDownloads, "Desktop", "desktop-s02-04-downloads.png");

  await page.goto(archiveUrl("video"), { waitUntil: "networkidle" });
  check((await page.locator("main").getByText(/resources shown/).first().textContent())?.trim() === "6 resources shown", "Video filter did not show six resources.");
  check((await page.getByRole("button", { name: "Video", exact: true }).getAttribute("class"))?.includes("filter-chip-active"), "Video filter is not active.");
  const pictureWritingCard = page.locator('a[href*="picture-writing-task-video-bring-the-pictures-to-life"]').first();
  check((await pictureWritingCard.getAttribute("href"))?.endsWith("?category=video"), "Picture-writing video link does not retain the Video filter.");
  check((await pictureWritingCard.locator(".resource-code").textContent())?.trim() === "S17", "Picture-writing video card does not show label S17.");
  const plotMountainCard = page.locator('a[href*="plot-mountain-explainer-video"]').first();
  check((await plotMountainCard.locator(".resource-code").textContent())?.trim() === "S18", "Plot mountain video card does not show label S18.");
  for (const video of expectedVideos) {
    await checkVideoCard(page, video, "Desktop");
  }
  await saveScreenshot(page, "desktop-video-archive.png");
  await audit(page);

  await pictureWritingCard.click();
  await page.waitForLoadState("networkidle");
  check((await page.locator("h1").textContent())?.includes("Picture Writing-Task Video"), "Picture-writing video detail page did not load.");
  check(await page.locator(".prompt-code pre").textContent().then(text => text?.includes("STAGE 1 – PLAN FIRST") ?? false), "Picture-writing video guide prompt did not load.");
  const pictureWritingVideoUrl = await page.getByRole("link", { name: "Watch video", exact: true }).getAttribute("href");
  check(pictureWritingVideoUrl === "https://www.youtube.com/watch?v=extBbAIXkZ4", "Picture-writing video action does not open the supplied YouTube video.");
  check(await page.getByRole("link", { name: "Watch video", exact: true }).getAttribute("target").then(value => value === "_blank"), "Picture-writing video action does not open in a new tab.");
  await audit(page);

  await page.goto(detailUrl("plot-mountain-explainer-video", "video"), { waitUntil: "networkidle" });
  check((await page.locator("h1").textContent())?.includes("Plot Mountain Explainer Video"), "Plot mountain video detail page did not load.");
  check(await page.locator(".prompt-code pre").textContent().then(text => text?.includes("exposition, rising action, climax, resolution") ?? false), "Plot mountain video guide prompt did not load.");
  const plotMountainVideoUrl = await page.getByRole("link", { name: "Watch video", exact: true }).getAttribute("href");
  check(plotMountainVideoUrl === "https://www.youtube.com/watch?v=j8PG6B4tPuQ", "Plot mountain video action does not open the supplied YouTube video.");
  await audit(page);

  const s19 = expectedVideos[0];
  const s19Card = resourceCard(page, s19.slug).locator("a");
  await page.goto(archiveUrl("video"), { waitUntil: "networkidle" });
  await s19Card.scrollIntoViewIfNeeded();
  const s19GuideResponse = waitForGuideResponse(page, s19);
  await s19Card.click();
  await page.waitForLoadState("networkidle");
  await checkAtPageTop(page, `Desktop ${s19.title} card navigation`);
  await checkVideoDetail(page, s19, s19GuideResponse, "Desktop");
  await saveScreenshot(page, "desktop-s19-illustrated-vocabulary-revision-video.png");
  await audit(page);

  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.getByRole("link", { name: /Back to the archive/i }).evaluate(link => link.click());
  await page.waitForFunction(() => window.location.pathname.endsWith("/resources") && new URLSearchParams(window.location.search).get("category") === "video");
  await checkAtPageTop(page, "Desktop Back to the archive navigation");
  check((await page.locator("main").getByText(/resources shown/).first().textContent())?.trim() === "6 resources shown", "Back to the archive did not restore the six-resource Video filter.");
  check((await page.getByRole("button", { name: "Video", exact: true }).getAttribute("class"))?.includes("filter-chip-active"), "Back to the archive did not restore the active Video filter.");

  for (const video of expectedVideos.slice(1)) {
    await openVideoDetail(page, video, "Desktop");
    await saveScreenshot(page, `desktop-${resourceCode(video.order).toLowerCase()}-${video.slug}.png`);
    await audit(page);
  }

  await checkInteractiveFlow(page, "Desktop");

  await page.goto(`${baseUrl}/resources/dse-english-vocabulary-glossary-from-a-reading-passage`, { waitUntil: "networkidle" });
  const downloadUrl = await page.getByRole("link", { name: "PDF sample", exact: true }).getAttribute("href");
  check(downloadUrl?.includes("/ai-showcase/assets/") && downloadUrl.endsWith(".pdf"), "Download action does not use the local static asset.");
  check((await page.locator(".prompt-code pre").evaluate(element => getComputedStyle(element).whiteSpace)) === "pre-wrap", "Prompt text is not line-wrapped.");
  await audit(page);
  await desktop.close();

  console.log("Tablet: checking existing homepage and Interactive archive coverage…");
  const tablet = await browser.newContext({ viewport: { width: 768, height: 1024 } });
  const tabletPage = await tablet.newPage();
  await installClipboardCapture(tabletPage);
  await checkHomeAboutAndAnchor(tabletPage, "Tablet");
  await checkInteractiveFlow(tabletPage, "Tablet", { archiveOnly: true });
  await tablet.close();

  console.log("Mobile: checking existing homepage, PDF and Video coverage…");
  const mobile = await browser.newContext({ viewport: { width: 375, height: 812 } });
  const mobilePage = await mobile.newPage();
  await installClipboardCapture(mobilePage);
  await checkHomeAboutAndAnchor(mobilePage, "Mobile", { mobile: true });

  await mobilePage.goto(archiveUrl("video"), { waitUntil: "networkidle" });
  check((await mobilePage.locator("main").getByText(/resources shown/).first().textContent())?.trim() === "6 resources shown", "Mobile Video filter did not show six resources.");
  for (const video of expectedVideos) {
    await checkVideoCard(mobilePage, video, "Mobile");
  }
  await saveScreenshot(mobilePage, "mobile-video-archive.png");
  await audit(mobilePage);

  for (const video of expectedVideos) {
    await openVideoDetail(mobilePage, video, "Mobile", { mobile: true });
    await saveScreenshot(mobilePage, `mobile-${resourceCode(video.order).toLowerCase()}-${video.slug}.png`);
    await audit(mobilePage);
  }

  await checkTextBasedPdfDownloadFlow(mobilePage, expectedTextBasedPdfDownloads, "Mobile", "mobile-s02-04-downloads.png");

  await checkInteractiveFlow(mobilePage, "Mobile", { mobile: true });

  await mobilePage.goto(detailUrl("plot-mountain-explainer-video", "video"), { waitUntil: "networkidle" });
  check((await mobilePage.locator("h1").textContent())?.includes("Plot Mountain Explainer Video"), "Mobile plot mountain video detail page did not load.");
  check((await mobilePage.locator(".resource-detail-code").textContent())?.trim() === "S18", "Mobile plot mountain video does not show label S18.");
  await audit(mobilePage);
  await mobile.close();

  const fallback = await readFile("dist/404.html", "utf8");
  const index = await readFile("dist/index.html", "utf8");
  check(fallback.includes('var base = "/ai-showcase"'), "GitHub Pages route fallback does not target the ai-showcase project path.");
  check(index.includes('replace(/\\/$/, "") + requestedPath'), "GitHub Pages fallback does not normalise the project base path.");
} finally {
  await browser.close();
}

if (failures.length) {
  console.error(failures.map(failure => `FAIL: ${failure}`).join("\n"));
  process.exit(1);
}

console.log("Static route fallback: PASS");
console.log("No administration workflow links: PASS");
console.log("Static local assets: PASS");
console.log("Archive filter persistence and page-top restoration: PASS");
console.log("Twenty-two resources, including six Video and six Interactive resources: PASS");
console.log("Six Video resources with S17–S21 labels and canonical YouTube actions: PASS");
console.log("S22 Oxbridge News Reader live-site action, exact prompt, static preview and import-note boundary: PASS");
console.log("All six Interactive resources: exact preview URLs, decoded dimensions, SHA-256, alt text and unchanged geometry: PASS");
console.log("Interactive desktop/mobile detail layout, canonical live/Gemini actions, preserved UTF-8 guide hashes and complete prompt copying: PASS");
console.log("Interactive desktop/mobile/tablet archive order, active filters, accessibility and page-top navigation: PASS");
console.log("S02–S04 PDF sample actions, exact replacement assets and filtered archive navigation: PASS");
console.log("Exact guide prompts, copy actions, wrapping and static previews: PASS");
console.log("Desktop, tablet and mobile WCAG audit: PASS");
