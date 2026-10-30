// @vitest-environment jsdom
import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Step } from '@/core/guides/types';
import { TooltipProvider } from '@/ui/components/ui/tooltip';

const mockGetStepsForGuide = vi.fn();
const mockGetScreenshotsForSteps = vi.fn();
const mockSendMessage = vi.fn();

vi.mock('@/core/guides/service', () => ({
  getStepsForGuide: (...args: unknown[]) => mockGetStepsForGuide(...args),
  getScreenshotsForSteps: (...args: unknown[]) => mockGetScreenshotsForSteps(...args),
}));

vi.mock('@/lib/messaging', () => ({
  sendMessage: (...args: unknown[]) => mockSendMessage(...args),
}));

vi.mock('@/lib/browser-api', () => ({
  getActiveTab: vi.fn().mockResolvedValue({ url: 'https://example.com' }),
  localStorage: {
    get: vi.fn().mockResolvedValue({ voiceEnabled: false }),
    set: vi.fn().mockResolvedValue(undefined),
  },
}));

import RecordingView from '../RecordingView';

describe('RecordingView pause and resume', () => {
  const steps: Step[] = [
    {
      id: 'step-1',
      guideId: 'g1',
      index: 0,
      description: 'First step',
      action: 'click',
      url: 'https://example.com',
      timestamp: Date.now(),
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    mockGetStepsForGuide.mockResolvedValue([...steps]);
    mockGetScreenshotsForSteps.mockResolvedValue(new Map());
    mockSendMessage.mockResolvedValue({ paused: true, resumed: true });
  });

  it('renders pause button and toggles between pause and resume', async () => {
    const { container } = render(
      <TooltipProvider>
        <RecordingView
          guideId="g1"
          onStop={vi.fn()}
          voice={{ type: 'VOICE_UPDATE', phase: 'idle' }}
          aiFailure={null}
          isPaused={false}
        />
      </TooltipProvider>,
    );

    await act(async () => {
      await Promise.resolve();
    });

    const pauseBtn = container.querySelector('button[aria-label="recording.pause"]');
    expect(pauseBtn).not.toBeNull();

    // Click pause
    await act(async () => {
      fireEvent.click(pauseBtn!);
    });

    expect(mockSendMessage).toHaveBeenCalledWith('pauseRecording', undefined);

    // After pause, button should switch to resume
    const resumeBtn = container.querySelector('button[aria-label="recording.resume"]');
    expect(resumeBtn).not.toBeNull();

    // Pill displays paused text
    expect(screen.getByText('recording.paused')).toBeDefined();

    // Click resume
    await act(async () => {
      fireEvent.click(resumeBtn!);
    });

    expect(mockSendMessage).toHaveBeenCalledWith('resumeRecording', undefined);
    expect(container.querySelector('button[aria-label="recording.pause"]')).not.toBeNull();
  });

  it('renders in paused state when isPaused is true initially', async () => {
    const { container } = render(
      <TooltipProvider>
        <RecordingView
          guideId="g1"
          onStop={vi.fn()}
          voice={{ type: 'VOICE_UPDATE', phase: 'idle' }}
          aiFailure={null}
          isPaused={true}
        />
      </TooltipProvider>,
    );

    await act(async () => {
      await Promise.resolve();
    });

    const resumeBtn = container.querySelector('button[aria-label="recording.resume"]');
    expect(resumeBtn).not.toBeNull();
    expect(screen.getByText('recording.paused')).toBeDefined();
  });
});
