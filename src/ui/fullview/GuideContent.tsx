import { CopyPlus, FileAudio, History, Loader2, Pencil, Play, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TypeAnimation } from 'react-type-animation';
import { i18n } from '#imports';
import { startInsertRecording } from '@/core/capture/start-insert-recording';
import { actionSteps } from '@/core/guides/blocks';
import {
  clearGuideTranscript,
  createSnapshot,
  deleteStep,
  duplicateGuide,
  getGuide,
  getScreenshotsForSteps,
  onGuidesChanged,
  replaceGuideHost,
  updateGuideDescription,
  updateGuideTitle,
  updateStepDescription,
} from '@/core/guides/service';
import type { SnapshotLike } from '@/core/guides/snapshot-diff';
import type { Guide, Screenshot, Snapshot, Step } from '@/core/guides/types';
import type { ScreenshotEdits } from '@/core/screenshot/types';
import { localStorage, openSidebar } from '@/lib/browser-api';
import { logger } from '@/lib/logger';
import { sendMessage } from '@/lib/messaging';
import { formatDate, getMostCommonDomain } from '@/lib/utils';
import { useFullview } from '@/stores/fullview';
import { Button } from '@/ui/components/ui/button';
import { Input } from '@/ui/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/ui/components/ui/popover';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/ui/components/ui/tooltip';
import AnnotationEditor from '@/ui/shared/AnnotationEditor';
import { useAskAi } from '@/ui/shared/AskAi';
import FaviconImg from '@/ui/shared/FaviconImg';
import { guideDescriptionErrorMessage } from '@/ui/shared/guide-description-error';
import Toast from '@/ui/shared/Toast';
import ContentsPanel from './components/ContentsPanel';
import GuideStepList from './components/GuideStepList';
import VersionHistoryPanel from './components/VersionHistoryPanel';
import { navigate } from './router';

interface GuideContentProps {
  guideId: string;
  initialStepId?: string;
  initialTool?: 'annotate' | 'redact' | 'crop' | 'target';
}

interface GuideData {
  guide: Guide;
  steps: Step[];
  screenshots: Map<string, Screenshot>;
}

interface PreviewData {
  snapshotId: string;
  steps: Step[];
  screenshots: Map<string, Screenshot>;
}

async function buildPreview(snapshot: Snapshot): Promise<PreviewData> {
  const rows = new Map(snapshot.screenshots.map((row) => [row.id, row]));
  const steps = [...snapshot.steps].sort((a, b) => a.index - b.index);
  const wanted = steps.map((s) => s.screenshotId).filter((id): id is string => !!id && rows.has(id));
  const live = await getScreenshotsForSteps(wanted);
  const blobs = new Map([...live.values()].map((row) => [row.id, row.blob]));
  const screenshots = new Map<string, Screenshot>();
  for (const step of steps) {
    const row = step.screenshotId ? rows.get(step.screenshotId) : undefined;
    const blob = row ? blobs.get(row.id) : undefined;
    if (row && blob) screenshots.set(step.id, { ...row, blob });
  }
  return { snapshotId: snapshot.id, steps, screenshots };
}

export default function GuideContent({ guideId, initialStepId, initialTool }: GuideContentProps) {
  const {
    setGuideTitle,
    setGuideStepCount,
    setGuideExportData,
    scrollToStep,
    activeStepId,
    editing,
    setEditing,
    historyOpen,
    setHistoryOpen,
    contentsOpen,
    setContentsOpen,
    historyRefreshKey,
    bumpHistoryRefresh,
  } = useFullview((s) => ({
    setGuideTitle: s.setGuideTitle,
    setGuideStepCount: s.setGuideStepCount,
    setGuideExportData: s.setGuideExportData,
    scrollToStep: s.scrollToStep,
    activeStepId: s.activeStepId,
    editing: s.editing,
    setEditing: s.setEditing,
    historyOpen: s.historyOpen,
    setHistoryOpen: s.setHistoryOpen,
    contentsOpen: s.contentsOpen,
    setContentsOpen: s.setContentsOpen,
    historyRefreshKey: s.historyRefreshKey,
    bumpHistoryRefresh: s.bumpHistoryRefresh,
  }));

  const [data, setData] = useState<GuideData | null>(null);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [typingTitle, setTypingTitle] = useState<string | null>(null);
  const [editingStepId, setEditingStepId] = useState<string | null>(null);
  const [editingTool, setEditingTool] = useState<'annotate' | 'redact' | 'crop' | 'target'>('annotate');
  const [preview, setPreview] = useState<Snapshot | null>(null);
  const [previewData, setPreviewData] = useState<PreviewData | null>(null);
  const [description, setDescription] = useState('');
  const [generating, setGenerating] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(false);
  const [descriptionError, setDescriptionError] = useState<string | null>(null);
  const [generatingTitle, setGeneratingTitle] = useState(false);
  const [aiBusySteps, setAiBusySteps] = useState<ReadonlySet<string>>(new Set());
  const [hostPopoverOpen, setHostPopoverOpen] = useState(false);
  const [nextHost, setNextHost] = useState('');
  const [aiBusyAll, setAiBusyAll] = useState(false);
  const [stepAiNotice, setStepAiNotice] = useState<string | null>(null);
  const titleRef = useRef('');
  const appliedInitialRef = useRef(false);
  const editingDescriptionRef = useRef(false);

  const loadGuide = useCallback(async () => {
    const result = await getGuide(guideId);
    if (result) {
      setData(result);
      if (!editingDescriptionRef.current) setDescription(result.guide.description ?? '');
      const newTitle = result.guide.title;
      const prev = titleRef.current;
      if (
        prev === i18n.t('fullview_untitledGuide') &&
        newTitle !== i18n.t('fullview_untitledGuide') &&
        result.steps.length > 0
      ) {
        setTypingTitle(newTitle);
      } else {
        titleRef.current = newTitle;
        setTitle(newTitle);
      }
      document.title = `${newTitle} — ${i18n.t('app_name')}`;
      setGuideTitle(newTitle);
      setGuideStepCount(actionSteps(result.steps).length);
    }
    setLoading(false);
  }, [guideId, setGuideTitle, setGuideStepCount]);

  useEffect(() => {
    loadGuide();
    return onGuidesChanged(() => loadGuide());
  }, [loadGuide]);

  useEffect(() => {
    if (data) setGuideExportData({ guideId, ...data });
  }, [data, guideId, setGuideExportData]);

  useEffect(() => {
    localStorage.get(['aiApiKey']).then((s) => setHasApiKey(Boolean(s.aiApiKey)));
  }, []);

  const handleTitleBlur = useCallback(async () => {
    if (!data || title === data.guide.title) return;
    await updateGuideTitle(guideId, title);
    setData((prev) => (prev ? { ...prev, guide: { ...prev.guide, title } } : prev));
    document.title = `${title} — ${i18n.t('app_name')}`;
  }, [data, guideId, title]);

  const handleGuideDescriptionBlur = useCallback(async () => {
    if (data && description !== (data.guide.description ?? '')) {
      await updateGuideDescription(guideId, description);
      setData((prev) => (prev ? { ...prev, guide: { ...prev.guide, description } } : prev));
    }
    editingDescriptionRef.current = false;
  }, [data, guideId, description]);

  const commitGuideDescription = useCallback(
    (next: string) => {
      setDescription(next);
      void updateGuideDescription(guideId, next);
      setData((prev) => (prev ? { ...prev, guide: { ...prev.guide, description: next } } : prev));
    },
    [guideId],
  );

  const askAi = useAskAi(description, commitGuideDescription, hasApiKey);

  const handleGenerateDescription = useCallback(async () => {
    setGenerating(true);
    setDescriptionError(null);
    try {
      const result = await sendMessage('generateGuideDescription', { guideId });
      if (result.error) {
        setDescriptionError(guideDescriptionErrorMessage(result.error));
        return;
      }
      const generated = result.description;
      if (!generated) return;
      setDescription(generated);
      setData((prev) => (prev ? { ...prev, guide: { ...prev.guide, description: generated } } : prev));
    } catch {
      setDescriptionError(guideDescriptionErrorMessage('generation-failed'));
    } finally {
      setGenerating(false);
    }
  }, [guideId]);

  const handleRegenerateTitle = useCallback(async () => {
    if (!data || data.steps.length === 0) return;
    setGeneratingTitle(true);
    setDescriptionError(null);
    try {
      const result = await sendMessage('generateGuideTitle', { guideId });
      if (result.error) {
        setDescriptionError(
          result.error === 'no-api-key' || result.error === 'no-steps'
            ? guideDescriptionErrorMessage(result.error)
            : guideDescriptionErrorMessage('generation-failed'),
        );
        return;
      }
      const generated = result.title;
      if (!generated) return;
      setTitle(generated);
      titleRef.current = generated;
      setGuideTitle(generated);
      document.title = `${generated} — ${i18n.t('app_name')}`;
      setData((prev) => (prev ? { ...prev, guide: { ...prev.guide, title: generated } } : prev));
    } catch {
      setDescriptionError(guideDescriptionErrorMessage('generation-failed'));
    } finally {
      setGeneratingTitle(false);
    }
  }, [data, guideId, setGuideTitle]);

  const handleFillSteps = useCallback(
    async (stepIds: string[]) => {
      if (!data) return;
      setStepAiNotice(null);
      if (stepIds.length > 0) {
        setAiBusySteps(new Set(stepIds));
      } else {
        setAiBusyAll(true);
      }
      try {
        const result = await sendMessage('generateStepDescriptions', {
          guideId,
          stepIds: stepIds.length > 0 ? stepIds : undefined,
        });
        if ('error' in result) {
          setStepAiNotice(
            result.error === 'no-api-key' || result.error === 'no-steps'
              ? guideDescriptionErrorMessage(result.error)
              : i18n.t('editor.fillStepsError'),
          );
          return;
        }
        setStepAiNotice(
          result.updated > 0
            ? i18n.t('editor.fillStepsDone', [String(result.updated)])
            : i18n.t('editor.fillStepsNone'),
        );
        if (result.updated > 0) await loadGuide();
      } catch {
        setStepAiNotice(i18n.t('editor.fillStepsError'));
      } finally {
        setAiBusySteps(new Set());
        setAiBusyAll(false);
      }
    },
    [data, guideId, loadGuide],
  );

  const handleDescriptionChange = useCallback(async (stepId: string, description: string) => {
    await updateStepDescription(stepId, description, 'manual');
    setData((prev) => {
      if (!prev) return prev;
      return { ...prev, steps: prev.steps.map((s) => (s.id === stepId ? { ...s, description } : s)) };
    });
  }, []);

  const handleDeleteStep = useCallback(
    async (stepId: string) => {
      try {
        if (await createSnapshot(guideId)) bumpHistoryRefresh();
      } catch (err) {
        logger.error('Snapshot before delete failed', err);
      }
      await deleteStep(guideId, stepId);
      await loadGuide();
    },
    [guideId, loadGuide, bumpHistoryRefresh],
  );

  const handleOpenEditor = useCallback(
    async (stepId: string, tool: 'annotate' | 'redact' | 'crop' | 'target') => {
      await loadGuide();
      setEditingStepId(stepId);
      setEditingTool(tool);
    },
    [loadGuide],
  );

  const handleEditorDone = useCallback(
    (edits: ScreenshotEdits) => {
      if (!editingStepId || !data) return;
      const screenshot = data.screenshots.get(editingStepId);
      if (!screenshot) return;
      setData((prev) => {
        if (!prev) return prev;
        const newScreenshots = new Map(prev.screenshots);
        newScreenshots.set(editingStepId, { ...screenshot, edits });
        return { ...prev, screenshots: newScreenshots };
      });
      setEditingStepId(null);
    },
    [editingStepId, data],
  );

  useEffect(() => {
    if (!preview) {
      setPreviewData(null);
      return;
    }
    let cancelled = false;
    buildPreview(preview)
      .then((built) => {
        if (!cancelled) setPreviewData(built);
      })
      .catch((err) => logger.error(' Version preview failed', err));
    return () => {
      cancelled = true;
    };
  }, [preview]);

  useEffect(() => {
    if (editing || !historyOpen) setPreview(null);
  }, [editing, historyOpen]);

  useEffect(() => {
    if (appliedInitialRef.current || !data || !initialStepId) return;
    if (!data.screenshots.has(initialStepId)) return;
    appliedInitialRef.current = true;
    scrollToStep(initialStepId);
    if (initialTool) {
      setEditingStepId(initialStepId);
      setEditingTool(initialTool);
    }
  }, [data, initialStepId, initialTool, scrollToStep]);

  const live = useMemo<SnapshotLike>(
    () => ({
      title: data?.guide.title ?? '',
      stepIds: data?.guide.stepIds ?? [],
      steps: data?.steps ?? [],
      screenshots: data ? [...data.screenshots.values()] : [],
    }),
    [data],
  );

  if (loading)
    return (
      <div>
        <div className="h-10 w-2/3 rounded-lg bg-border/50 animate-pulse" />
        <div className="h-4 w-48 rounded bg-border/30 animate-pulse mt-3 mb-8" />
        <div className="space-y-6">
          {[0, 1, 2].map((i) => (
            <div key={i} className="rounded-xl border border-border/50 p-4">
              <div
                className="aspect-video rounded-lg bg-[#f2f4fa] animate-pulse mb-3"
                style={{ animationDelay: `${i * 150}ms` }}
              />
              <div
                className="h-4 w-3/4 rounded bg-border/40 animate-pulse"
                style={{ animationDelay: `${i * 150 + 50}ms` }}
              />
            </div>
          ))}
        </div>
      </div>
    );
  if (!data) return <p className="text-sm py-12 text-center text-purple">{i18n.t('fullview_guideNotFound')}</p>;

  const previewView = preview && previewData?.snapshotId === preview.id ? previewData : null;
  const viewSteps = previewView ? previewView.steps : data.steps;
  const viewScreenshots = previewView ? previewView.screenshots : data.screenshots;
  const actionCount = actionSteps(viewSteps).length;
  const domain = getMostCommonDomain(viewSteps);
  const editingScreenshot = editingStepId ? data.screenshots.get(editingStepId) : undefined;
  const animatingTitle = preview ? null : typingTitle;
  const untitledPending =
    !preview && !typingTitle && title === i18n.t('fullview_untitledGuide') && viewSteps.length > 0;
  const metaGenerating = (untitledPending || animatingTitle !== null) && !description;

  return (
    <div className="flex flex-col min-h-[calc(100vh-64px)]">
      {editingStepId && editingScreenshot && (
        <AnnotationEditor
          screenshot={editingScreenshot}
          tool={editingTool}
          onDone={handleEditorDone}
          onCancel={() => setEditingStepId(null)}
        />
      )}

      <div className={historyOpen || contentsOpen ? 'flex items-start gap-6' : ''}>
        <div className={historyOpen || contentsOpen ? 'flex-1 min-w-0' : ''}>
          {preview && (
            <div className="flex items-center gap-2 rounded-lg bg-secondary border border-border px-4 py-3 mb-4">
              <History size={15} className="text-accent shrink-0" />
              <span className="text-[12px] text-foreground">{i18n.t('history.readOnlyBanner')}</span>
            </div>
          )}

          <div className={untitledPending ? 'min-h-[88px]' : ''}>
            {untitledPending ? (
              <div className="text-[32px] font-extrabold leading-tight animate-gradient-text bg-[length:300%_100%] bg-clip-text text-transparent bg-gradient-to-r from-muted-foreground via-violet to-muted-foreground max-w-[480px]">
                {i18n.t('fullview_writingTitle')}
              </div>
            ) : animatingTitle ? (
              <div className="relative text-[32px] font-extrabold leading-tight">
                <div className="invisible" aria-hidden="true">
                  {animatingTitle}
                </div>
                <div className="absolute inset-0 text-foreground">
                  <TypeAnimation
                    sequence={[
                      animatingTitle,
                      () => {
                        titleRef.current = animatingTitle;
                        setTitle(animatingTitle);
                        setTypingTitle(null);
                      },
                    ]}
                    speed={70}
                    cursor={false}
                  />
                  <span className="inline-block w-[3px] h-[30px] bg-violet ml-0.5 align-text-bottom animate-blink" />
                </div>
              </div>
            ) : editing && !preview ? (
              <div className="flex items-start gap-2">
                <textarea
                  ref={(el) => {
                    if (el) {
                      el.style.height = '0';
                      el.style.height = `${el.scrollHeight}px`;
                    }
                  }}
                  value={title}
                  rows={1}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setGuideTitle(e.target.value);
                    const el = e.target;
                    el.style.height = '0';
                    el.style.height = `${el.scrollHeight}px`;
                  }}
                  onBlur={handleTitleBlur}
                  className="flex-1 min-w-0 text-[32px] font-extrabold bg-transparent border-b-2 border-transparent hover:border-border focus:outline-none focus:border-accent p-0 text-foreground resize-none leading-tight overflow-hidden"
                />
                {hasApiKey && viewSteps.length > 0 && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        onClick={() => {
                          if (generatingTitle) return;
                          void handleRegenerateTitle();
                        }}
                        aria-disabled={generatingTitle}
                        aria-label={i18n.t('editor.regenerateTitle')}
                        className="shrink-0 mt-1.5 p-1 rounded-md text-muted-foreground hover:text-accent hover:bg-secondary transition-colors aria-disabled:cursor-not-allowed aria-disabled:hover:text-muted-foreground aria-disabled:hover:bg-transparent"
                      >
                        {generatingTitle ? (
                          <Loader2 size={15} className="animate-spin text-accent" />
                        ) : (
                          <Sparkles size={15} />
                        )}
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>{i18n.t('editor.regenerateTitle')}</TooltipContent>
                  </Tooltip>
                )}
              </div>
            ) : (
              <h1 className="text-[32px] font-extrabold leading-tight text-foreground whitespace-pre-wrap break-words">
                {preview ? preview.title : title}
              </h1>
            )}
          </div>

          {!preview && (
            <div className="mt-3">
              {metaGenerating ? (
                <div className="max-w-[720px] text-[15px] leading-relaxed animate-gradient-text bg-[length:300%_100%] bg-clip-text text-transparent bg-gradient-to-r from-muted-foreground via-violet to-muted-foreground">
                  {i18n.t('fullview_writingDescription')}
                </div>
              ) : editing ? (
                <div className="flex items-start gap-2 max-w-[720px]">
                  <textarea
                    ref={(el) => {
                      if (el) {
                        el.style.height = '0';
                        el.style.height = `${el.scrollHeight}px`;
                      }
                    }}
                    value={description}
                    rows={2}
                    onChange={(e) => {
                      setDescription(e.target.value);
                      const el = e.target;
                      el.style.height = '0';
                      el.style.height = `${el.scrollHeight}px`;
                    }}
                    onFocus={() => {
                      editingDescriptionRef.current = true;
                    }}
                    onSelect={askAi.onSelect}
                    onBlur={handleGuideDescriptionBlur}
                    placeholder={i18n.t('editor.descriptionPlaceholder')}
                    className="flex-1 resize-none overflow-hidden bg-transparent p-0 text-[15px] leading-relaxed text-muted-foreground placeholder:text-muted-foreground/60 border-b-2 border-transparent hover:border-border focus:outline-none focus:border-accent"
                  />
                  {hasApiKey && <span className="shrink-0 mt-0.5">{askAi.trigger}</span>}
                  {hasApiKey &&
                    (() => {
                      const busy = generating || metaGenerating;
                      const label = description
                        ? i18n.t('editor.regenerateDescription')
                        : i18n.t('editor.generateDescription');
                      return (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              type="button"
                              onClick={() => {
                                if (busy) return;
                                void handleGenerateDescription();
                              }}
                              aria-disabled={busy}
                              aria-label={label}
                              className="shrink-0 mt-0.5 p-1 rounded-md text-muted-foreground hover:text-accent hover:bg-secondary transition-colors aria-disabled:cursor-not-allowed aria-disabled:hover:text-muted-foreground aria-disabled:hover:bg-transparent"
                            >
                              {busy ? (
                                <Loader2 size={15} className="animate-spin text-accent" />
                              ) : (
                                <Sparkles size={15} />
                              )}
                            </button>
                          </TooltipTrigger>
                          <TooltipContent>{label}</TooltipContent>
                        </Tooltip>
                      );
                    })()}
                  <Toast message={descriptionError} onDismiss={() => setDescriptionError(null)} />
                </div>
              ) : (
                description && (
                  <p className="max-w-[720px] text-[15px] leading-relaxed text-muted-foreground">{description}</p>
                )
              )}
            </div>
          )}

          <Toast message={stepAiNotice} onDismiss={() => setStepAiNotice(null)} />

          <div className="flex items-center gap-1.5 mt-2 mb-4 flex-wrap">
            <span className="inline-flex items-center text-[11px] font-medium text-muted-foreground bg-card border border-border px-2.5 py-0.5 rounded-full">
              {formatDate(data.guide.createdAt)}
            </span>
            <span className="inline-flex items-center text-[11px] font-medium text-muted-foreground bg-card border border-border px-2.5 py-0.5 rounded-full">
              {actionCount !== 1
                ? i18n.t('fullview_stepCountPlural', [String(actionCount)])
                : i18n.t('fullview_stepCount', [String(actionCount)])}
            </span>
            {domain && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground bg-card border border-border pl-1.5 pr-2.5 py-0.5 rounded-full">
                <FaviconImg domain={domain} size={14} className="rounded-full" />
                {domain}
                {editing && !preview && (
                  <Popover
                    open={hostPopoverOpen}
                    onOpenChange={(open) => {
                      setHostPopoverOpen(open);
                      if (open) setNextHost(domain);
                    }}
                  >
                    <PopoverTrigger asChild>
                      <button
                        type="button"
                        aria-label="Edit host"
                        className="ml-0.5 p-0.5 rounded hover:text-accent transition-colors"
                      >
                        <Pencil size={10} />
                      </button>
                    </PopoverTrigger>
                    <PopoverContent align="start" className="w-64 p-3 space-y-2">
                      <p className="text-[11px] font-semibold text-foreground">Replace host across steps</p>
                      <Input
                        value={nextHost}
                        onChange={(e) => setNextHost(e.target.value)}
                        placeholder="app.example.com"
                        className="h-8 text-[12px]"
                      />
                      <div className="flex justify-end gap-1.5">
                        <Button variant="ghost" size="sm" onClick={() => setHostPopoverOpen(false)}>
                          {i18n.t('common.cancel')}
                        </Button>
                        <Button
                          size="sm"
                          disabled={!nextHost.trim() || nextHost.trim() === domain}
                          onClick={async () => {
                            try {
                              if (await createSnapshot(guideId)) bumpHistoryRefresh();
                            } catch (err) {
                              logger.error('Snapshot before host edit failed', err);
                            }
                            const count = await replaceGuideHost(guideId, domain, nextHost);
                            setHostPopoverOpen(false);
                            if (count > 0) {
                              setStepAiNotice(`Updated host on ${count} step${count === 1 ? '' : 's'}`);
                              await loadGuide();
                            }
                          }}
                        >
                          {i18n.t('common.save')}
                        </Button>
                      </div>
                    </PopoverContent>
                  </Popover>
                )}
              </span>
            )}
            {!preview && (
              <button
                type="button"
                onClick={async () => {
                  const copy = await duplicateGuide(guideId);
                  if (copy) navigate({ page: 'guide', guideId: copy.id });
                }}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground bg-card border border-border hover:border-accent hover:text-accent px-2.5 py-0.5 rounded-full transition-colors"
              >
                <CopyPlus size={11} />
                Duplicate
              </button>
            )}
            {!preview && data.guide.voiceTranscript && data.guide.voiceTranscript.length > 0 && (
              <Popover>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground bg-card border border-border hover:border-accent hover:text-accent px-2.5 py-0.5 rounded-full transition-colors"
                  >
                    <FileAudio size={11} />
                    Transcript ({data.guide.voiceTranscript.length})
                  </button>
                </PopoverTrigger>
                <PopoverContent align="start" className="w-80 p-3 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-foreground">Voice Transcript</span>
                    <button
                      type="button"
                      onClick={async () => {
                        await clearGuideTranscript(guideId);
                        await loadGuide();
                      }}
                      className="inline-flex items-center gap-1 text-[10px] font-medium text-destructive hover:underline"
                    >
                      <Trash2 size={11} />
                      Delete transcript
                    </button>
                  </div>
                  <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
                    {data.guide.voiceTranscript.map((entry) => (
                      <div
                        key={`${entry.timestamp}-${entry.stepId ?? entry.text}`}
                        className="rounded-lg border border-border bg-secondary/40 p-2 text-[11px] space-y-1"
                      >
                        <p className="text-foreground leading-snug">{entry.text}</p>
                        {entry.stepId && (
                          <button
                            type="button"
                            onClick={async () => {
                              await updateStepDescription(entry.stepId!, entry.text);
                              setStepAiNotice('Restored spoken text to step');
                              await loadGuide();
                            }}
                            className="inline-flex items-center gap-1 text-[10px] font-semibold text-accent hover:underline"
                          >
                            <RotateCcw size={10} />
                            Restore to step
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
            )}
            {editing && !preview && hasApiKey && viewSteps.length > 0 && (
              <button
                onClick={() => {
                  if (aiBusyAll) return;
                  void handleFillSteps([]);
                }}
                disabled={aiBusyAll}
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-primary-foreground bg-primary hover:bg-primary/90 px-3 py-0.5 rounded-full transition-colors disabled:opacity-30 disabled:cursor-not-allowed ml-auto"
              >
                {aiBusyAll ? <Loader2 size={11} className="animate-spin" /> : <Sparkles size={11} />}
                {i18n.t('editor.fillAllWithAi')}
              </button>
            )}
            {!editing && !preview && viewSteps.length > 0 && (
              <button
                onClick={() => {
                  openSidebar();
                  void sendMessage('startGuideMe', { guideId });
                }}
                disabled={!viewSteps.some((s) => s.elementMeta)}
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-primary-foreground bg-primary hover:bg-primary/90 px-3 py-0.5 rounded-full transition-colors disabled:opacity-30 disabled:cursor-not-allowed ml-auto"
              >
                <Play size={11} />
                {i18n.t('fullview_guideMe')}
              </button>
            )}
          </div>

          <GuideStepList
            guideId={guideId}
            steps={viewSteps}
            screenshots={viewScreenshots}
            onDescriptionChange={handleDescriptionChange}
            onDelete={handleDeleteStep}
            onOpenEditor={handleOpenEditor}
            onReorder={(newSteps) => setData((prev) => (prev ? { ...prev, steps: newSteps } : prev))}
            readOnly={!editing || preview !== null}
            hasApiKey={hasApiKey}
            onChanged={loadGuide}
            onFillWithAi={handleFillSteps}
            aiBusySteps={aiBusySteps}
            aiBusyAll={aiBusyAll}
            onInsertRecording={(targetGuideId, insertAtIndex, tabId) => {
              openSidebar();
              void startInsertRecording(targetGuideId, insertAtIndex, tabId);
            }}
          />
        </div>

        {contentsOpen && (
          <ContentsPanel
            guideId={guideId}
            steps={viewSteps}
            activeStepId={activeStepId}
            canReorder={editing && preview === null}
            onSelectStep={scrollToStep}
            onReorder={(newSteps) => setData((prev) => (prev ? { ...prev, steps: newSteps } : prev))}
            onSnapshotCreated={bumpHistoryRefresh}
            onClose={() => setContentsOpen(false)}
          />
        )}

        {historyOpen && (
          <VersionHistoryPanel
            guideId={guideId}
            selectedId={preview?.id ?? null}
            refreshKey={historyRefreshKey}
            live={live}
            onSelect={(snapshot) => {
              setPreview(snapshot);
              if (snapshot) setEditing(false);
            }}
            onRestored={loadGuide}
            onClose={() => setHistoryOpen(false)}
          />
        )}
      </div>
    </div>
  );
}
