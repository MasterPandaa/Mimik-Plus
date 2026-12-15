import { ArrowDown, ArrowUp, GripVertical, Heading, ListOrdered, MessageSquareText, X } from 'lucide-react';
import { useState } from 'react';
import { isBlock, stepNumbers } from '@/core/guides/blocks';
import { createSnapshot, reorderSteps } from '@/core/guides/service';
import type { Step } from '@/core/guides/types';
import { logger } from '@/lib/logger';

interface ContentsPanelProps {
  guideId: string;
  steps: Step[];
  activeStepId: string | null;
  canReorder: boolean;
  onSelectStep: (stepId: string) => void;
  onReorder: (newSteps: Step[]) => void;
  onSnapshotCreated?: () => void;
  onClose: () => void;
}

export default function ContentsPanel({
  guideId,
  steps,
  activeStepId,
  canReorder,
  onSelectStep,
  onReorder,
  onSnapshotCreated,
  onClose,
}: ContentsPanelProps) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const numbers = stepNumbers(steps);

  const commitReorder = async (from: number, to: number) => {
    if (from === to || from < 0 || to < 0 || from >= steps.length || to >= steps.length) return;
    const next = [...steps];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    const indexed = next.map((step, index) => ({ ...step, index }));
    onReorder(indexed);
    try {
      if (await createSnapshot(guideId)) onSnapshotCreated?.();
    } catch (err) {
      logger.error('Snapshot before contents reorder failed', err);
    }
    await reorderSteps(
      guideId,
      indexed.map((step) => step.id),
    );
  };

  const handleDragEnd = () => {
    if (dragIndex !== null && dragOverIndex !== null && dragIndex !== dragOverIndex) {
      void commitReorder(dragIndex, dragOverIndex);
    }
    setDragIndex(null);
    setDragOverIndex(null);
  };

  return (
    <aside
      aria-label="Guide contents"
      className="w-72 shrink-0 sticky top-4 max-h-[calc(100vh-110px)] flex flex-col rounded-xl border border-border bg-card overflow-hidden"
    >
      <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-border">
        <div className="flex items-center gap-1.5">
          <ListOrdered size={14} className="text-accent" />
          <span className="text-xs font-bold text-foreground">Contents</span>
          <span className="text-[11px] text-muted-foreground">({steps.length})</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close contents"
          className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
        >
          <X size={13} />
        </button>
      </div>

      {canReorder && (
        <div className="px-3.5 py-1.5 text-[10px] text-muted-foreground bg-secondary/40 border-b border-border">
          Drag rows or use arrows to reorder steps
        </div>
      )}

      <div className="overflow-y-auto p-2 space-y-1">
        {steps.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-6">No steps yet</p>
        ) : (
          steps.map((step, index) => {
            const active = activeStepId === step.id;
            const block = isBlock(step);
            const num = numbers.get(step.id);
            const isTarget = dragOverIndex === index && dragIndex !== null && dragIndex !== index;

            return (
              <div
                key={step.id}
                draggable={canReorder}
                onDragStart={() => canReorder && setDragIndex(index)}
                onDragOver={(e) => {
                  if (!canReorder) return;
                  e.preventDefault();
                  if (dragOverIndex !== index) setDragOverIndex(index);
                }}
                onDragEnd={handleDragEnd}
                className={`group flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs transition-colors ${
                  active ? 'bg-secondary text-foreground font-semibold' : 'text-foreground/85 hover:bg-secondary/60'
                } ${isTarget ? 'ring-2 ring-accent' : ''} ${dragIndex === index ? 'opacity-40' : ''}`}
              >
                {canReorder && (
                  <GripVertical
                    size={12}
                    className="shrink-0 text-muted-foreground cursor-grab active:cursor-grabbing"
                  />
                )}

                <button
                  type="button"
                  onClick={() => onSelectStep(step.id)}
                  className="flex-1 min-w-0 flex items-center gap-2 text-left"
                >
                  {block ? (
                    <span className="w-5 h-5 rounded-md bg-secondary text-accent flex items-center justify-center shrink-0">
                      {step.blockType === 'heading' ? <Heading size={11} /> : <MessageSquareText size={11} />}
                    </span>
                  ) : (
                    <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center shrink-0">
                      {num ?? index + 1}
                    </span>
                  )}
                  <span className="truncate">{step.description?.trim() || `Step ${num ?? index + 1}`}</span>
                </button>

                {canReorder && (
                  <div className="flex items-center gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                    <button
                      type="button"
                      disabled={index === 0}
                      aria-label={`Move step ${index + 1} up`}
                      onClick={() => void commitReorder(index, index - 1)}
                      className="p-0.5 rounded hover:bg-card text-muted-foreground hover:text-foreground disabled:opacity-25 disabled:pointer-events-none"
                    >
                      <ArrowUp size={11} />
                    </button>
                    <button
                      type="button"
                      disabled={index === steps.length - 1}
                      aria-label={`Move step ${index + 1} down`}
                      onClick={() => void commitReorder(index, index + 1)}
                      className="p-0.5 rounded hover:bg-card text-muted-foreground hover:text-foreground disabled:opacity-25 disabled:pointer-events-none"
                    >
                      <ArrowDown size={11} />
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}
