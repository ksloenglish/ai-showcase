import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { parseResourceMarkdown } from "./lib/resourceMarkdown";
import { categoryDefinitions, formatResourceCode, resourceCatalogue } from "./resourceCatalogue";
import interactivePreviews from "../scripts/fixtures/interactive-previews.json";

const suppliedRevisionVideos = [
  {
    order: 19,
    slug: "illustrated-vocabulary-revision-video",
    videoUrl: "https://www.youtube.com/watch?v=QbvH6yuWpz0",
    guideFile: "illustrated-vocabulary-revision-video.md",
    sourceHash: "732b9f65704a7fb7b9a518a931690ed216812897f6af966cea25905b0baf0872",
    firstLine: "You are helping me create an illustrated English vocabulary revision video for [YEAR GROUP] students.",
    lastLine: "Ask one focused clarification question only if an essential input is missing. Otherwise, proceed with the first planning and approval stage. The required approval pauses are separate from clarification questions: do not skip them or run ahead to the final video.",
    requiredText: "Every picture must contain a clearly readable human participant",
  },
  {
    order: 20,
    slug: "essential-dse-paper-3-tips-revision-video",
    videoUrl: "https://www.youtube.com/watch?v=nFwHOH04VM0",
    guideFile: "essential-dse-paper-3-tips-revision-video.md",
    sourceHash: "79530c5b8cf4947c4536a69fded16446c3a9f4281c8027d1b1b8f98a311aa755",
    firstLine: "You are helping me create a short narrated revision video for senior secondary students in Hong Kong who are preparing for the HKDSE English Language Paper 3 (Writing) exam.",
    lastLine: "Ask one focused question only if an essential input is missing. Otherwise, proceed.",
    requiredText: "Match the closing to the greeting",
  },
  {
    order: 21,
    slug: "grammar-explainer-video-script-scene-plan-and-captions",
    videoUrl: "https://www.youtube.com/watch?v=i1YILiniGcw",
    guideFile: "grammar-explainer-video-script-scene-plan-and-captions.md",
    sourceHash: "7028c8cad6503743f8703b31f2c5d6ac42bd9235290a523ff02484b14c434225",
    firstLine: 'You are helping me plan a short grammar explainer video for [YEAR GROUP, e.g. Hong Kong secondary students] at [SCHOOL NAME]. The video is presented by a friendly, trendy virtual study buddy called [STUDY BUDDY NAME]. Address the viewers as "[SCHOOL NAME] students".',
    lastLine: "Ask one focused question only if an essential input is missing (for example the unit title or the pages). Otherwise, proceed. Do not start building any video until I have approved the script.",
    requiredText: "Both must have identical timings.",
  },
];

const suppliedUpdatedDseExamples = [
  {
    order: 2,
    slug: "dse-news-article-cloze-exercise",
    sampleFile: "dse-news-article-cloze-exercise_1ba8cff2.pdf",
    previewFile: "dse-news-article-cloze-exercise-preview_1ba8cff2-paper-stage.webp",
    sourceHash: "1ba8cff2a82f75d69a675b312955ff61aba9436fbde3e7801332b4f4306fe488",
    previewAlt: "Environmental Willpower",
  },
  {
    order: 3,
    slug: "dse-news-fact-sheet-cloze-exercise",
    sampleFile: "dse-news-fact-sheet-cloze-exercise_19a7abce.pdf",
    previewFile: "dse-news-fact-sheet-cloze-exercise-preview_19a7abce-paper-stage.webp",
    sourceHash: "19a7abce6be6caf48f35d81fcf6995425e4ae20a7813256277172750997b6bdd",
    previewAlt: "Social Media’s Harmful Impact",
  },
  {
    order: 4,
    slug: "dse-news-article-proofreading-exercise",
    sampleFile: "dse-news-article-proofreading-exercise_cbd572d5.pdf",
    previewFile: "dse-news-article-proofreading-exercise-preview_cbd572d5-paper-stage.webp",
    sourceHash: "cbd572d56213a8b329f71051384ba4eee86bbe8d5d732df483bba6ce56f92c98",
    previewAlt: "Be Proactive to Get Active",
  },
];

describe("static resource catalogue", () => {
  it("contains the complete twenty-two-resource archive with unique slugs and continuous labels", () => {
    expect(resourceCatalogue).toHaveLength(22);
    expect(new Set(resourceCatalogue.map(resource => resource.slug)).size).toBe(22);
    expect(new Set(resourceCatalogue.map(resource => resource.category))).toEqual(new Set(categoryDefinitions.map(category => category.id)));
    expect([...resourceCatalogue.map(resource => resource.order)].sort((left, right) => left - right)).toEqual(Array.from({ length: 22 }, (_, index) => index + 1));
    expect(formatResourceCode(19)).toBe("S19");
    expect(formatResourceCode(20)).toBe("S20");
    expect(formatResourceCode(21)).toBe("S21");
    expect(formatResourceCode(22)).toBe("S22");
  });

  it("includes all six classroom videos in the Video category without replacing existing entries", () => {
    const videos = resourceCatalogue.filter(resource => resource.category === "video");
    expect(videos).toHaveLength(6);
    expect(videos.map(resource => resource.slug)).toEqual([
      "ai-short-film-production",
      "picture-writing-task-video-bring-the-pictures-to-life",
      "plot-mountain-explainer-video",
      "illustrated-vocabulary-revision-video",
      "essential-dse-paper-3-tips-revision-video",
      "grammar-explainer-video-script-scene-plan-and-captions",
    ]);
    expect(videos.slice(1, 3).map(resource => resource.sampleUrl)).toEqual([
      "https://www.youtube.com/watch?v=extBbAIXkZ4",
      "https://www.youtube.com/watch?v=j8PG6B4tPuQ",
    ]);
    expect(videos.slice(1).map(resource => resource.order)).toEqual([17, 18, 19, 20, 21]);
  });

  it.each(suppliedRevisionVideos)("matches $slug to its supplied video, guide and preview", ({ order, slug, videoUrl, guideFile }) => {
    const resource = resourceCatalogue.find(item => item.slug === slug);
    expect(resource).toMatchObject({ order, category: "video", sampleType: "video", sampleUrl: videoUrl, outputLabel: "Watch video", previewAspectRatio: "16 / 9" });
    expect(resource?.guideUrl).toBe(`/assets/${guideFile}`);
    expect(resource?.previewUrl).toBe(`/assets/${slug}-preview.jpg`);
    expect(resource?.previewAlt.length).toBeGreaterThan(20);
  });

  it.each(suppliedRevisionVideos)("preserves the supplied $slug guide and extracts the complete copyable prompt", ({ guideFile, sourceHash, firstLine, lastLine, requiredText }) => {
    const source = readFileSync(resolve("public/assets", guideFile), "utf8");
    expect(createHash("sha256").update(source).digest("hex")).toBe(sourceHash);
    const guide = parseResourceMarkdown(source);
    const expectedPrompt = source.match(/## Copy-and-paste prompt\s*\n\s*```text\n([\s\S]*?)\n```/)?.[1];
    expect(expectedPrompt).toBeTruthy();
    expect(guide.prompt).toBe(expectedPrompt?.trim());
    expect(guide.prompt.startsWith(firstLine)).toBe(true);
    expect(guide.prompt.endsWith(lastLine)).toBe(true);
    expect(guide.prompt).toContain(requiredText);
    for (const section of [guide.whatThisMakes, guide.whatYouNeed, guide.howToUse, guide.beforeClassroomUse, guide.fallback, guide.whatYouCanChange]) {
      expect(section.length).toBeGreaterThan(20);
    }
    expect(guide.extraSections).toHaveLength(0);
  });

  it.each(suppliedUpdatedDseExamples)("uses the exact supplied $slug example PDF and its standard paper-stage preview", ({ order, slug, sampleFile, previewFile, sourceHash, previewAlt }) => {
    const resource = resourceCatalogue.find(item => item.slug === slug);
    expect(resource).toMatchObject({
      order,
      category: "text-based",
      sampleType: "download",
      sampleUrl: `/assets/${sampleFile}`,
      previewUrl: `/assets/${previewFile}`,
      outputLabel: "PDF sample",
    });
    expect(resource?.previewAlt).toContain(previewAlt);
    const sample = readFileSync(resolve("public/assets", sampleFile));
    expect(createHash("sha256").update(sample).digest("hex")).toBe(sourceHash);
    expect(sample.subarray(0, 5).toString()).toBe("%PDF-");
  });

  it("adds S22 as a sixth interactive resource without replacing earlier entries", () => {
    const interactive = resourceCatalogue.filter(resource => resource.category === "interactive");
    expect(interactive.map(resource => resource.slug)).toEqual([
      "vocabulary-revision-website",
      "four-option-vocabulary-practice-website",
      "grammar-challenge-website",
      "solidmemory-leaderboard-and-awards-website",
      "historical-interview-character-for-students",
      "oxbridge-news-reader",
    ]);
    expect(interactive.at(-1)).toMatchObject({
      order: 22,
      title: "Oxbridge News Reader",
      sampleType: "live-site",
      sampleUrl: "https://ksloenglish.github.io/oxbridge-news-reader/",
      outputLabel: "Open live website",
      guideUrl: "/assets/oxbridge-news-reader.md",
      previewUrl: `/assets/${interactivePreviews.find(resource => resource.order === 22)?.preview}`,
      previewAspectRatio: "16 / 9",
      tags: ["News", "Reading", "Vocabulary", "CEFR", "Website"],
    });
  });

  it("refreshes five public Interactive previews while retaining the approved sign-in-protected Gemini screenshot", () => {
    expect(interactivePreviews).toHaveLength(6);
    expect(interactivePreviews.filter(resource => resource.refreshed).map(resource => resource.order)).toEqual([12, 13, 14, 15, 22]);
    expect(interactivePreviews.find(resource => !resource.refreshed)).toMatchObject({
      order: 16,
      preview: "r16-historical-interview-conversation-preview_8efd884c.webp",
      previewSha256: "0ac72204a88647ed5aa207b451f2e2c184905fc7df98adada2494702983f7695",
    });
    expect(resourceCatalogue.filter(resource => resource.category === "interactive").map(resource => resource.slug)).toEqual(interactivePreviews.map(resource => resource.slug));
  });

  it.each(interactivePreviews)("preserves $slug guides and live actions and uses its exact reviewed preview", fixture => {
    const resource = resourceCatalogue.find(item => item.slug === fixture.slug);
    expect(resource).toMatchObject({
      order: fixture.order,
      title: fixture.title,
      shortTitle: fixture.shortTitle,
      category: "interactive",
      guideUrl: `/assets/${fixture.guide}`,
      previewUrl: `/assets/${fixture.preview}`,
      previewAspectRatio: fixture.order === 22 ? "16 / 9" : "16 / 10",
      sampleType: fixture.sampleType,
      sampleUrl: fixture.sampleUrl,
      outputLabel: fixture.outputLabel,
    });
    expect(resource?.previewAlt.length).toBeGreaterThan(20);
    const guide = readFileSync(resolve("public/assets", fixture.guide));
    expect(createHash("sha256").update(guide).digest("hex")).toBe(fixture.guideSha256);
    expect(parseResourceMarkdown(guide.toString("utf8")).prompt.length).toBeGreaterThan(100);
    const preview = readFileSync(resolve("public/assets", fixture.preview));
    expect(preview.length).toBe(fixture.previewBytes);
    expect(createHash("sha256").update(preview).digest("hex")).toBe(fixture.previewSha256);
    expect(preview.subarray(0, 4).toString()).toBe("RIFF");
    expect(preview.subarray(8, 12).toString()).toBe("WEBP");
    const manifest = JSON.parse(readFileSync(resolve("public/assets/manifest.json"), "utf8"));
    const entry = manifest.assets.find((asset: { filename: string }) => asset.filename === fixture.preview);
    expect(entry).toMatchObject({ filename: fixture.preview, bytes: fixture.previewBytes, contentType: "image/webp" });
    if (fixture.refreshed) {
      expect(fixture.preview).toBe(`${fixture.slug}-preview-20261218_${fixture.previewSha256.slice(0, 8)}.webp`);
      expect(fixture.previewWidth).toBe(1280);
      expect(fixture.previewWidth / fixture.previewHeight).toBeCloseTo(fixture.previewAspectRatio);
      expect(preview.subarray(12, 16).toString()).toBe("VP8L");
      expect(entry).toMatchObject({
        width: fixture.previewWidth,
        height: fixture.previewHeight,
        sha256: fixture.previewSha256,
        capturedOn: "2026-12-18",
        captureViewport: { width: fixture.previewWidth, height: fixture.previewHeight },
        captureScrollY: 0,
        encoding: "lossless",
        sourceUrl: fixture.order === 15 ? "https://ksloenglish.github.io/smem-board/" : fixture.sampleUrl,
      });
    }
  });

  it("preserves the News Reader guide and complete prompt without displaying its import note", () => {
    const source = readFileSync(resolve("public/assets/oxbridge-news-reader.md"), "utf8");
    expect(createHash("sha256").update(source).digest("hex")).toBe("d9c195ba4cec07218277e258ee60df5996da8f05c20a761112ff66d5f62aa7c7");
    expect(source).toContain("## Note for adding this to the AI Resource Showcase");
    const guide = parseResourceMarkdown(source);
    const expectedPrompt = source.match(/## Copy-and-paste prompt\s*\n\s*```text\n([\s\S]*?)\n```/)?.[1];
    expect(expectedPrompt).toBeTruthy();
    expect(guide.prompt).toBe(expectedPrompt?.trim());
    expect(guide.prompt).toContain("The browser must load only the published snapshot from the same site origin.");
    expect(guide.prompt).toContain("The reader must not call any AI model from the browser.");
    expect(guide.prompt.endsWith("If you cannot create the files, test the website, or publish it, say so clearly before claiming completion. Offer the closest useful alternative. Ask one focused question only if an essential detail is missing. Otherwise, proceed.")).toBe(true);
    for (const section of [guide.whatThisMakes, guide.whatYouNeed, guide.howToUse, guide.beforeClassroomUse, guide.fallback, guide.whatYouCanChange]) {
      expect(section.length).toBeGreaterThan(20);
    }
    expect(guide.extraSections).toHaveLength(0);
  });

  it("uses local static assets for every guide, preview and downloadable sample", () => {
    for (const resource of resourceCatalogue) {
      expect(resource.guideUrl).toMatch(/^\/assets\/.*\.md$/);
      expect(resource.previewUrl).toMatch(/^\/assets\/.*\.(jpg|png|webp)$/);
      if (resource.sampleType === "download") expect(resource.sampleUrl).toMatch(/^\/assets\/.*\.pdf$/);
      else expect(resource.sampleUrl).toMatch(/^https:\/\//);
    }
  });
});
