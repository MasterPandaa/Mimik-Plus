import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../db';
import {
  addStepToGuide,
  copyStepsToGuide,
  createGuide,
  createStep,
  duplicateGuide,
  duplicateStep,
  getGuide,
  getScreenshotsForSteps,
  getStepsForGuide,
  replaceGuideHost,
  saveScreenshot,
  updateGuideTitle,
} from '../service';

async function seedGuide(id: string, title: string, urls: string[]) {
  await createGuide(id);
  await updateGuideTitle(id, title);
  const stepIds: string[] = [];
  for (let i = 0; i < urls.length; i++) {
    const stepId = `${id}-step-${i}`;
    const shotId = `${id}-shot-${i}`;
    await saveScreenshot({
      id: shotId,
      stepId,
      blob: new Blob(['img'], { type: 'image/jpeg' }),
      mimeType: 'image/jpeg',
      width: 100,
      height: 100,
    });
    await createStep({
      id: stepId,
      guideId: id,
      index: i,
      description: `Step ${i + 1}`,
      action: 'click',
      url: urls[i],
      timestamp: 1000 + i,
      screenshotId: shotId,
    });
    await addStepToGuide(id, stepId);
    stepIds.push(stepId);
  }
  return stepIds;
}

beforeEach(async () => {
  await db.guides.clear();
  await db.steps.clear();
  await db.screenshots.clear();
  await db.snapshots.clear();
});

describe('Phase 1 guide & step actions', () => {
  it('duplicates a guide with independent steps and screenshots', async () => {
    await seedGuide('g1', 'Deploy Flow', ['https://staging.app.dev/login', 'https://staging.app.dev/settings']);

    const copy = await duplicateGuide('g1');
    expect(copy).not.toBeNull();
    expect(copy!.id).not.toBe('g1');
    expect(copy!.title).toBe('Deploy Flow (Copy)');
    expect(copy!.stepIds).toHaveLength(2);

    const copySteps = await getStepsForGuide(copy!.id);
    expect(copySteps.map((s) => s.description)).toEqual(['Step 1', 'Step 2']);
    expect(copySteps[0].id).not.toBe('g1-step-0');
    expect(copySteps[0].screenshotId).not.toBe('g1-shot-0');

    const copyShots = await getScreenshotsForSteps(copySteps.map((s) => s.screenshotId!));
    expect(copyShots.size).toBe(2);
  });

  it('duplicates a step right after the original and re-indexes', async () => {
    const [s0] = await seedGuide('g1', 'Test', ['https://a.com/1', 'https://a.com/2']);

    const duplicated = await duplicateStep('g1', s0);
    expect(duplicated).not.toBeNull();
    expect(duplicated!.index).toBe(1);

    const steps = await getStepsForGuide('g1');
    expect(steps).toHaveLength(3);
    expect(steps.map((s) => [s.index, s.description])).toEqual([
      [0, 'Step 1'],
      [1, 'Step 1'],
      [2, 'Step 2'],
    ]);
    expect(steps[1].screenshotId).not.toBe(steps[0].screenshotId);
  });

  it('copies selected steps to a new guide and to an existing guide', async () => {
    const [s0, , s2] = await seedGuide('src', 'Main', ['https://a.com/1', 'https://a.com/2', 'https://a.com/3']);
    await seedGuide('dst', 'Target', ['https://b.com/1']);

    const toNew = await copyStepsToGuide('src', [s2, s0], 'new');
    expect(toNew.copiedCount).toBe(2);
    const newGuide = await getGuide(toNew.targetGuideId);
    expect(newGuide?.guide.title).toBe('Main (Excerpt)');
    const newSteps = await getStepsForGuide(toNew.targetGuideId);
    expect(newSteps.map((s) => s.description)).toEqual(['Step 1', 'Step 3']);

    const toExisting = await copyStepsToGuide('src', [s0], 'dst');
    expect(toExisting.copiedCount).toBe(1);
    const dstSteps = await getStepsForGuide('dst');
    expect(dstSteps.map((s) => [s.index, s.description])).toEqual([
      [0, 'Step 1'],
      [1, 'Step 1'],
    ]);
  });

  it('replaces host across matching steps while preserving paths and skipping non-matching hosts', async () => {
    await seedGuide('g1', 'Host Edit', [
      'https://staging.example.com/admin?tab=1',
      'https://other.example.com/docs',
      'https://staging.example.com/billing#top',
    ]);

    const updated = await replaceGuideHost('g1', 'staging.example.com', 'app.example.com');
    expect(updated).toBe(2);

    const steps = await getStepsForGuide('g1');
    expect(steps.map((s) => s.url)).toEqual([
      'https://app.example.com/admin?tab=1',
      'https://other.example.com/docs',
      'https://app.example.com/billing#top',
    ]);
  });
});
