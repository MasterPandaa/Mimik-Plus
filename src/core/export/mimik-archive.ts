import { dataUrlToBytes } from '@/core/export/branding';
import { blobToDataUrl } from '@/core/export/utils';
import { saveImportedGuide } from '@/core/guides/service';
import type { BlockType, CalloutVariant, DescriptionSource, Guide, Screenshot, Step } from '@/core/guides/types';
import { resolveViewport } from '@/core/screenshot/geometry';
import { renderScreenshot } from '@/core/screenshot/render';

export const MIMIK_ARCHIVE_FORMAT = 'mimik-guide' as const;
export const MIMIK_ARCHIVE_VERSION = 1 as const;

export interface MimikArchiveScreenshot {
  dataUrl: string;
  mimeType: string;
  width: number;
  height: number;
}

export interface MimikArchiveStep {
  index: number;
  description: string;
  action: string;
  url: string;
  timestamp: number;
  descriptionSource?: DescriptionSource;
  blockType?: BlockType;
  calloutVariant?: CalloutVariant;
  calloutColor?: string;
  screenshot?: MimikArchiveScreenshot;
}

export interface MimikArchiveV1 {
  format: typeof MIMIK_ARCHIVE_FORMAT;
  version: typeof MIMIK_ARCHIVE_VERSION;
  exportedAt: number;
  guide: {
    title: string;
    description?: string;
    createdAt: number;
  };
  steps: MimikArchiveStep[];
}

const VALID_DATA_URL = /^data:(image\/(?:webp|png|jpeg|jpg|gif));base64,([A-Za-z0-9+/=\s]+)$/;
const VALID_BLOCK_TYPES = new Set<string>(['heading', 'callout']);
const VALID_CALLOUT_VARIANTS = new Set<string>(['info', 'warning', 'error', 'success', 'custom']);
const VALID_DESC_SOURCES = new Set<string>(['narration', 'ai', 'heuristic', 'manual']);

export interface ExportMimikOptions {
  render?: (screenshot: Screenshot) => Promise<Blob>;
}

/**
 * Exports a guide into a portable `.mimik` JSON archive.
 * Privacy guarantees:
 * - Typed input values (`inputValue`), raw `elementMeta`, and `domContext` are stripped.
 * - Screenshots are baked via `renderScreenshot` so Smart Blur redactions and annotations
 *   are permanently flattened into pixels without shipping unredacted source images.
 */
export async function exportGuideAsMimik(
  guide: Guide,
  steps: Step[],
  screenshots: Map<string, Screenshot>,
  options: ExportMimikOptions = {},
): Promise<string> {
  const render = options.render ?? ((s: Screenshot) => renderScreenshot(s, { format: 'image/webp', quality: 0.9 }));
  const sorted = [...steps].sort((a, b) => a.index - b.index);
  const archiveSteps: MimikArchiveStep[] = [];

  for (let i = 0; i < sorted.length; i++) {
    const step = sorted[i];
    const shot = screenshots.get(step.id);
    let bakedScreenshot: MimikArchiveScreenshot | undefined;

    if (shot) {
      const bakedBlob = await render(shot);
      const dataUrl = await blobToDataUrl(bakedBlob);
      const viewport = resolveViewport(shot);
      bakedScreenshot = {
        dataUrl,
        mimeType: bakedBlob.type || 'image/webp',
        width: Math.round(viewport.width),
        height: Math.round(viewport.height),
      };
    }

    archiveSteps.push({
      index: i,
      description: step.description,
      action: step.action,
      url: step.url,
      timestamp: step.timestamp,
      ...(step.descriptionSource ? { descriptionSource: step.descriptionSource } : {}),
      ...(step.blockType ? { blockType: step.blockType } : {}),
      ...(step.calloutVariant ? { calloutVariant: step.calloutVariant } : {}),
      ...(step.calloutColor ? { calloutColor: step.calloutColor } : {}),
      ...(bakedScreenshot ? { screenshot: bakedScreenshot } : {}),
    });
  }

  const archive: MimikArchiveV1 = {
    format: MIMIK_ARCHIVE_FORMAT,
    version: MIMIK_ARCHIVE_VERSION,
    exportedAt: Date.now(),
    guide: {
      title: guide.title,
      ...(guide.description ? { description: guide.description } : {}),
      createdAt: guide.createdAt,
    },
    steps: archiveSteps,
  };

  return JSON.stringify(archive);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function parseMimikArchive(raw: string): MimikArchiveV1 {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('Invalid .mimik file: could not parse JSON');
  }

  if (!isRecord(parsed)) throw new Error('Invalid .mimik file: root must be an object');
  if (parsed.format !== MIMIK_ARCHIVE_FORMAT) {
    throw new Error('Invalid .mimik file: unrecognized archive format');
  }
  if (parsed.version !== MIMIK_ARCHIVE_VERSION) {
    throw new Error(`Unsupported .mimik version: ${String(parsed.version)}`);
  }

  if (!isRecord(parsed.guide) || typeof parsed.guide.title !== 'string' || !parsed.guide.title.trim()) {
    throw new Error('Invalid .mimik file: missing guide title');
  }
  if (!Array.isArray(parsed.steps)) {
    throw new Error('Invalid .mimik file: steps must be an array');
  }

  const steps: MimikArchiveStep[] = parsed.steps.map((item, idx) => {
    if (!isRecord(item)) throw new Error(`Invalid .mimik file: step ${idx + 1} is malformed`);
    if (typeof item.description !== 'string' || typeof item.action !== 'string' || typeof item.url !== 'string') {
      throw new Error(`Invalid .mimik file: step ${idx + 1} is missing required fields`);
    }

    let screenshot: MimikArchiveScreenshot | undefined;
    if (item.screenshot !== undefined) {
      if (!isRecord(item.screenshot) || typeof item.screenshot.dataUrl !== 'string') {
        throw new Error(`Invalid .mimik file: step ${idx + 1} has an invalid screenshot`);
      }
      const match = VALID_DATA_URL.exec(item.screenshot.dataUrl);
      if (!match) {
        throw new Error(`Invalid .mimik file: step ${idx + 1} screenshot must be a valid image data URL`);
      }
      const width = Number(item.screenshot.width);
      const height = Number(item.screenshot.height);
      if (!Number.isFinite(width) || width <= 0 || !Number.isFinite(height) || height <= 0) {
        throw new Error(`Invalid .mimik file: step ${idx + 1} screenshot has invalid dimensions`);
      }
      screenshot = {
        dataUrl: item.screenshot.dataUrl,
        mimeType: typeof item.screenshot.mimeType === 'string' ? item.screenshot.mimeType : match[1],
        width: Math.round(width),
        height: Math.round(height),
      };
    }

    const blockType =
      typeof item.blockType === 'string' && VALID_BLOCK_TYPES.has(item.blockType)
        ? (item.blockType as BlockType)
        : undefined;
    const calloutVariant =
      typeof item.calloutVariant === 'string' && VALID_CALLOUT_VARIANTS.has(item.calloutVariant)
        ? (item.calloutVariant as CalloutVariant)
        : undefined;
    const descriptionSource =
      typeof item.descriptionSource === 'string' && VALID_DESC_SOURCES.has(item.descriptionSource)
        ? (item.descriptionSource as DescriptionSource)
        : undefined;

    return {
      index: idx,
      description: item.description,
      action: item.action,
      url: item.url,
      timestamp: typeof item.timestamp === 'number' && Number.isFinite(item.timestamp) ? item.timestamp : Date.now(),
      ...(descriptionSource ? { descriptionSource } : {}),
      ...(blockType ? { blockType } : {}),
      ...(calloutVariant ? { calloutVariant } : {}),
      ...(typeof item.calloutColor === 'string' ? { calloutColor: item.calloutColor } : {}),
      ...(screenshot ? { screenshot } : {}),
    };
  });

  return {
    format: MIMIK_ARCHIVE_FORMAT,
    version: MIMIK_ARCHIVE_VERSION,
    exportedAt:
      typeof parsed.exportedAt === 'number' && Number.isFinite(parsed.exportedAt) ? parsed.exportedAt : Date.now(),
    guide: {
      title: parsed.guide.title.trim(),
      ...(typeof parsed.guide.description === 'string' && parsed.guide.description.trim()
        ? { description: parsed.guide.description.trim() }
        : {}),
      createdAt:
        typeof parsed.guide.createdAt === 'number' && Number.isFinite(parsed.guide.createdAt)
          ? parsed.guide.createdAt
          : Date.now(),
    },
    steps,
  };
}

export async function importMimikArchive(raw: string): Promise<Guide> {
  const archive = parseMimikArchive(raw);
  const now = Date.now();
  const guideId = crypto.randomUUID();
  const stepIds: string[] = [];
  const steps: Step[] = [];
  const screenshots: Screenshot[] = [];

  for (let i = 0; i < archive.steps.length; i++) {
    const src = archive.steps[i];
    const stepId = crypto.randomUUID();
    stepIds.push(stepId);

    let screenshotId: string | undefined;
    if (src.screenshot) {
      screenshotId = crypto.randomUUID();
      const bytes = dataUrlToBytes(src.screenshot.dataUrl);
      const blob = new Blob([bytes as BlobPart], { type: src.screenshot.mimeType });
      screenshots.push({
        id: screenshotId,
        stepId,
        blob,
        mimeType: src.screenshot.mimeType,
        width: src.screenshot.width,
        height: src.screenshot.height,
      });
    }

    steps.push({
      id: stepId,
      guideId,
      index: i,
      description: src.description,
      action: src.action,
      url: src.url,
      timestamp: src.timestamp,
      ...(screenshotId ? { screenshotId } : {}),
      ...(src.descriptionSource ? { descriptionSource: src.descriptionSource } : {}),
      ...(src.blockType ? { blockType: src.blockType } : {}),
      ...(src.calloutVariant ? { calloutVariant: src.calloutVariant } : {}),
      ...(src.calloutColor ? { calloutColor: src.calloutColor } : {}),
    });
  }

  const guide: Guide = {
    id: guideId,
    title: archive.guide.title,
    ...(archive.guide.description ? { description: archive.guide.description } : {}),
    createdAt: archive.guide.createdAt,
    updatedAt: now,
    stepIds,
    starred: false,
    deletedAt: null,
  };

  return saveImportedGuide(guide, steps, screenshots);
}
