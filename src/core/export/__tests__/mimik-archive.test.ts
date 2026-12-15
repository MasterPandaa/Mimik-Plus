// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  exportGuideAsMimik,
  importMimikArchive,
  MIMIK_ARCHIVE_FORMAT,
  MIMIK_ARCHIVE_VERSION,
  parseMimikArchive,
} from '@/core/export/mimik-archive';
import { formatStepBadgeLabel } from '@/core/export/video-export';
import { stepNumbers } from '@/core/guides/blocks';
import { db } from '@/core/guides/db';
import { getGuide } from '@/core/guides/service';
import type { Guide, Screenshot, Step } from '@/core/guides/types';

describe('.mimik archive export & import', () => {
  beforeEach(async () => {
    await db.guides.clear();
    await db.steps.clear();
    await db.screenshots.clear();
  });

  it('strips sensitive input values, DOM context, and raw edits on export, then imports cleanly', async () => {
    const guide: Guide = {
      id: 'guide-1',
      title: 'Deploy Production Release',
      description: 'Safe release checklist',
      createdAt: 1_700_000_000_000,
      updatedAt: 1_700_000_001_000,
      stepIds: ['step-1', 'step-2'],
      starred: true,
      deletedAt: null,
    };

    const steps: Step[] = [
      {
        id: 'step-1',
        guideId: 'guide-1',
        index: 0,
        description: 'Enter API token',
        action: 'input',
        url: 'https://app.example.com/tokens',
        timestamp: 1_700_000_000_100,
        screenshotId: 'shot-1',
        inputValue: 'sk-super-secret-value',
        domContext: '{"raw":"secret-dom"}',
        elementMeta: {
          tag: 'input',
          cssSelector: '#token',
          textContent: null,
          ariaLabel: 'Token',
          placeholder: null,
          altText: null,
          name: 'token',
          role: null,
          href: null,
          inputType: 'password',
          dataTestId: null,
          rect: { x: 10, y: 20, width: 100, height: 32 },
          devicePixelRatio: 1,
        },
        descriptionSource: 'ai',
      },
      {
        id: 'step-2',
        guideId: 'guide-1',
        index: 1,
        description: 'Review before shipping',
        action: 'block',
        url: '',
        timestamp: 1_700_000_000_200,
        blockType: 'callout',
        calloutVariant: 'warning',
      },
    ];

    const fakeBakedBlob = new Blob([new Uint8Array([137, 80, 78, 71])], { type: 'image/png' });
    const screenshots = new Map<string, Screenshot>([
      [
        'step-1',
        {
          id: 'shot-1',
          stepId: 'step-1',
          blob: new Blob([new Uint8Array([1, 2, 3])], { type: 'image/jpeg' }),
          mimeType: 'image/jpeg',
          width: 1280,
          height: 720,
          edits: {
            annotations: [{ id: 'blur-1', type: 'redact', x: 10, y: 10, w: 80, h: 20, style: 'blur' }],
          },
        },
      ],
    ]);

    const raw = await exportGuideAsMimik(guide, steps, screenshots, {
      render: async () => fakeBakedBlob,
    });

    expect(raw).not.toContain('sk-super-secret-value');
    expect(raw).not.toContain('secret-dom');
    expect(raw).not.toContain('blur-1');

    const parsed = parseMimikArchive(raw);
    expect(parsed.format).toBe(MIMIK_ARCHIVE_FORMAT);
    expect(parsed.version).toBe(MIMIK_ARCHIVE_VERSION);
    expect(parsed.steps).toHaveLength(2);
    expect(parsed.steps[0].screenshot?.width).toBe(1280);
    expect(parsed.steps[0].screenshot?.dataUrl).toMatch(/^data:image\/png;base64,/);

    const imported = await importMimikArchive(raw);
    expect(imported.id).not.toBe('guide-1');
    expect(imported.title).toBe('Deploy Production Release');
    expect(imported.description).toBe('Safe release checklist');
    expect(imported.starred).toBe(false);

    const loaded = await getGuide(imported.id);
    expect(loaded).not.toBeNull();
    expect(loaded?.steps).toHaveLength(2);
    expect(loaded?.steps[0].inputValue).toBeUndefined();
    expect(loaded?.steps[1].blockType).toBe('callout');
    expect(loaded?.screenshots.size).toBe(1);
  });

  it('rejects malformed or unsupported .mimik files', () => {
    expect(() => parseMimikArchive('not-json')).toThrow(/could not parse JSON/i);
    expect(() => parseMimikArchive(JSON.stringify({ format: 'other', version: 1 }))).toThrow(/unrecognized/i);
    expect(() => parseMimikArchive(JSON.stringify({ format: MIMIK_ARCHIVE_FORMAT, version: 99 }))).toThrow(
      /Unsupported/i,
    );
    expect(() =>
      parseMimikArchive(
        JSON.stringify({
          format: MIMIK_ARCHIVE_FORMAT,
          version: 1,
          guide: { title: 'Test', createdAt: 1 },
          steps: [
            {
              description: 'Bad shot',
              action: 'click',
              url: 'https://example.com',
              screenshot: { dataUrl: 'javascript:alert(1)', width: 100, height: 100 },
            },
          ],
        }),
      ),
    ).toThrow(/valid image data URL/i);
  });
});

describe('video & GIF step number badge', () => {
  it('formats badge labels and preserves full-guide numbering when a step has no screenshot', () => {
    expect(formatStepBadgeLabel(3, 5)).toEqual({ primary: '3', secondary: ' / 5' });
    expect(formatStepBadgeLabel(1)).toEqual({ primary: '1', secondary: '' });

    const allSteps: Step[] = [
      { id: 's1', guideId: 'g', index: 0, description: 'One', action: 'click', url: '', timestamp: 1 },
      {
        id: 'b1',
        guideId: 'g',
        index: 1,
        description: 'Note',
        action: 'block',
        url: '',
        timestamp: 2,
        blockType: 'heading',
      },
      { id: 's2', guideId: 'g', index: 2, description: 'Two (no screenshot)', action: 'click', url: '', timestamp: 3 },
      { id: 's3', guideId: 'g', index: 3, description: 'Three', action: 'click', url: '', timestamp: 4 },
    ];
    const map = stepNumbers(allSteps);
    expect(map.get('s1')).toBe(1);
    expect(map.get('b1')).toBeUndefined();
    expect(map.get('s2')).toBe(2);
    expect(map.get('s3')).toBe(3);
    expect(map.size).toBe(3);
  });
});
