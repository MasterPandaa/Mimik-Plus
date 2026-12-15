import { CopyPlus, Sparkles, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { i18n } from '#imports';
import { isBlock, stepNumbers } from '@/core/guides/blocks';
import {
  copyStepsToGuide,
  createSnapshot,
  deleteSteps,
  duplicateStep,
  getGuides,
  insertBlock,
  reorderSteps,
} from '@/core/guides/service';
import type { BlockType, Guide, Screenshot, Step } from '@/core/guides/types';
import { dominantRatio } from '@/core/screenshot/geometry';
import { logger } from '@/lib/logger';
import { useFullview } from '@/stores/fullview';
import { Button } from '@/ui/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/ui/components/ui/popover';
import BlockCard from '@/ui/shared/BlockCard';
import CaptureTabDialog from '@/ui/shared/CaptureTabDialog';
import ConfirmDialog from '@/ui/shared/ConfirmDialog';
import EmptyGuideState from '@/ui/shared/EmptyGuideState';
import InsertBlockMenu from '@/ui/shared/InsertBlockMenu';
import StepCard from '@/ui/sidepanel/StepCard';

interface GuideStepListProps {
  guideId: string;
  steps: Step[];
  screenshots: Map<string, Screenshot>;
  onDescriptionChange: (stepId: string, description: string) => void;
  onDelete: (stepId: string) => void;
  onOpenEditor: (stepId: string, tool: 'annotate' | 'redact' | 'crop' | 'target') => void;
  onReorder: (newSteps: Step[]) => void;
  readOnly?: boolean;
  onChanged?: () => void;
  hasApiKey?: boolean;
  onInsertRecording?: (guideId: string, insertAtIndex: number, tabId: number) => void;
  onFillWithAi?: (stepIds: string[]) => void;
  aiBusySteps?: ReadonlySet<string>;
  aiBusyAll?: boolean;
}

export default function GuideStepList({
  guideId,
  steps,
  screenshots,
  onDescriptionChange,
  onDelete,
  onOpenEditor,
  onReorder,
  readOnly,
  onChanged,
  hasApiKey,
  onInsertRecording,
  onFillWithAi,
  aiBusySteps,
  aiBusyAll,
}: GuideStepListProps) {
  const { scrollToStepId, setActiveStepId, bumpHistoryRefresh } = useFullview((s) => ({
    scrollToStepId: s.scrollToStepId,
    setActiveStepId: s.setActiveStepId,
    bumpHistoryRefresh: s.bumpHistoryRefresh,
  }));

  const [recordAtIndex, setRecordAtIndex] = useState<number | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);
  const [copyOpen, setCopyOpen] = useState(false);
  const [otherGuides, setOtherGuides] = useState<Guide[]>([]);
  const anchorIndex = useRef<number | null>(null);
  const stepRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const frameRatio = dominantRatio(screenshots);
  const numbers = stepNumbers(steps);

  useEffect(() => {
    if (scrollToStepId) {
      stepRefs.current.get(scrollToStepId)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [scrollToStepId]);

  useEffect(() => {
    if (steps.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveStepId(entry.target.getAttribute('data-step-id'));
          }
        }
      },
      { threshold: 0.5 },
    );
    for (const el of stepRefs.current.values()) observer.observe(el);
    return () => observer.disconnect();
  }, [steps, setActiveStepId]);

  useEffect(() => {
    if (readOnly) {
      setSelected(new Set());
      anchorIndex.current = null;
    }
  }, [readOnly]);

  const handleDragEnd = () => {
    if (dragIndex !== null && dragOverIndex !== null && dragIndex !== dragOverIndex) {
      const newSteps = [...steps];
      const [moved] = newSteps.splice(dragIndex, 1);
      newSteps.splice(dragOverIndex, 0, moved);
      reorderSteps(
        guideId,
        newSteps.map((s) => s.id),
      );
      onReorder(newSteps);
    }
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const handleInsertBlock = async (atIndex: number, blockType: BlockType) => {
    await insertBlock(guideId, atIndex, blockType, '');
    onChanged?.();
  };

  const toggleSelected = (index: number, extend: boolean) => {
    const from = extend && anchorIndex.current !== null ? anchorIndex.current : index;
    anchorIndex.current = index;
    setSelected((prev) => {
      const next = new Set(prev);
      const adding = !prev.has(steps[index].id);
      for (let i = Math.min(from, index); i <= Math.max(from, index); i++) {
        if (adding) next.add(steps[i].id);
        else next.delete(steps[i].id);
      }
      return next;
    });
  };

  const handleDuplicateStep = async (stepId: string) => {
    try {
      if (await createSnapshot(guideId)) bumpHistoryRefresh();
    } catch (err) {
      logger.error('Snapshot before duplicate failed', err);
    }
    await duplicateStep(guideId, stepId);
    onChanged?.();
  };

  const handleOpenCopyMenu = async (open: boolean) => {
    setCopyOpen(open);
    if (!open) return;
    const all = await getGuides();
    setOtherGuides(all.filter((g) => g.id !== guideId));
  };

  const handleCopySelected = async (target: string | 'new') => {
    const ids = steps.filter((step) => selected.has(step.id)).map((step) => step.id);
    await copyStepsToGuide(guideId, ids, target);
    setCopyOpen(false);
    setSelected(new Set());
    anchorIndex.current = null;
    onChanged?.();
  };

  const handleBulkDelete = async () => {
    setConfirmBulkDelete(false);
    const ids = steps.filter((step) => selected.has(step.id)).map((step) => step.id);
    try {
      if (await createSnapshot(guideId)) bumpHistoryRefresh();
    } catch (err) {
      logger.error(' Snapshot before bulk delete failed', err);
    }
    await deleteSteps(guideId, ids);
    setSelected(new Set());
    anchorIndex.current = null;
    onChanged?.();
  };

  const dragHandlers = (idx: number) =>
    readOnly
      ? undefined
      : {
          onDragStart: (e: React.DragEvent) => {
            setDragIndex(idx);
            e.dataTransfer.effectAllowed = 'move';
          },
          onDragOver: (e: React.DragEvent) => {
            e.preventDefault();
            setDragOverIndex(idx);
          },
          onDragEnd: handleDragEnd,
        };

  const captureDialog = (
    <CaptureTabDialog
      open={recordAtIndex !== null}
      onCancel={() => setRecordAtIndex(null)}
      onStart={(tabId) => {
        const atIndex = recordAtIndex;
        setRecordAtIndex(null);
        if (atIndex !== null) onInsertRecording?.(guideId, atIndex, tabId);
      }}
    />
  );

  if (steps.length === 0) {
    return (
      <div className="flex flex-col">
        <EmptyGuideState />
        {!readOnly && (
          <InsertBlockMenu
            onInsert={(blockType) => handleInsertBlock(0, blockType)}
            onRecord={onInsertRecording && (() => setRecordAtIndex(0))}
          />
        )}
        {captureDialog}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {!readOnly && (
        <InsertBlockMenu
          onInsert={(blockType) => handleInsertBlock(0, blockType)}
          onRecord={onInsertRecording && (() => setRecordAtIndex(0))}
        />
      )}
      {steps.map((step, idx) => (
        <div
          key={step.id}
          ref={(el) => {
            if (el) stepRefs.current.set(step.id, el);
            else stepRefs.current.delete(step.id);
          }}
          data-step-id={step.id}
        >
          {dragOverIndex === idx && dragIndex !== null && dragIndex !== idx && (
            <div className="h-1 bg-accent rounded-full mx-4 mb-2" />
          )}
          <div className="flex items-start gap-2">
            {!readOnly && (
              <input
                type="checkbox"
                checked={selected.has(step.id)}
                onChange={() => {}}
                onClick={(e) => toggleSelected(idx, e.shiftKey)}
                aria-label={i18n.t('editor.selectStep')}
                className="mt-3 shrink-0 w-4 h-4 accent-accent"
              />
            )}
            <div className="flex-1 min-w-0">
              {isBlock(step) ? (
                <BlockCard
                  step={step}
                  onDescriptionChange={onDescriptionChange}
                  onDelete={onDelete}
                  onChanged={onChanged}
                  readOnly={readOnly}
                  dragHandleProps={dragHandlers(idx)}
                />
              ) : (
                <StepCard
                  step={step}
                  number={numbers.get(step.id) ?? 0}
                  screenshot={screenshots.get(step.id)}
                  placeholderRatio={frameRatio}
                  frameRatio={frameRatio}
                  onDescriptionChange={onDescriptionChange}
                  onDelete={onDelete}
                  onDuplicate={handleDuplicateStep}
                  onOpenEditor={onOpenEditor}
                  readOnly={readOnly}
                  hasApiKey={hasApiKey}
                  onChanged={onChanged}
                  dragHandleProps={dragHandlers(idx)}
                  onFillWithAi={onFillWithAi && ((stepId) => onFillWithAi([stepId]))}
                  fillBusy={aiBusySteps?.has(step.id) ?? false}
                />
              )}
            </div>
          </div>
          {!readOnly && (
            <InsertBlockMenu
              onInsert={(blockType) => handleInsertBlock(idx + 1, blockType)}
              onRecord={onInsertRecording && (() => setRecordAtIndex(idx + 1))}
            />
          )}
        </div>
      ))}
      {captureDialog}
      {selected.size > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 rounded-full border border-border bg-card px-4 py-2 shadow-lg">
          <span className="text-[12px] font-medium text-foreground">
            {i18n.t('editor.selectedCount', [String(selected.size)])}
          </span>
          {hasApiKey && onFillWithAi && (aiBusyAll === undefined || !aiBusyAll) && (
            <Button
              variant="outline"
              size="sm"
              disabled={(aiBusySteps?.size ?? 0) > 0}
              onClick={() => onFillWithAi?.([...selected])}
            >
              <Sparkles size={13} />
              {i18n.t('editor.fillWithAi')}
            </Button>
          )}
          <Popover open={copyOpen} onOpenChange={(open) => void handleOpenCopyMenu(open)}>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm">
                <CopyPlus size={13} />
                Copy to…
              </Button>
            </PopoverTrigger>
            <PopoverContent align="center" side="top" className="w-56 p-1.5">
              <button
                type="button"
                onClick={() => void handleCopySelected('new')}
                className="w-full text-left px-2.5 py-1.5 rounded-md text-[12px] font-semibold text-accent hover:bg-secondary transition-colors"
              >
                + New guide
              </button>
              {otherGuides.length > 0 && <div className="my-1 h-px bg-border" />}
              <div className="max-h-48 overflow-y-auto space-y-0.5">
                {otherGuides.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => void handleCopySelected(g.id)}
                    className="w-full text-left px-2.5 py-1.5 rounded-md text-[12px] text-foreground hover:bg-secondary truncate transition-colors"
                  >
                    {g.title}
                  </button>
                ))}
              </div>
            </PopoverContent>
          </Popover>
          <Button variant="ghost" size="sm" onClick={() => setSelected(new Set())}>
            {i18n.t('common.cancel')}
          </Button>
          <Button variant="destructive" size="sm" onClick={() => setConfirmBulkDelete(true)}>
            <Trash2 size={13} />
            {i18n.t('common.delete')}
          </Button>
        </div>
      )}
      <ConfirmDialog
        open={confirmBulkDelete}
        heading={
          selected.size === 1
            ? i18n.t('editor.deleteSelectedStep', ['1'])
            : i18n.t('editor.deleteSelectedSteps', [String(selected.size)])
        }
        destructive
        onConfirm={handleBulkDelete}
        onCancel={() => setConfirmBulkDelete(false)}
      />
    </div>
  );
}
