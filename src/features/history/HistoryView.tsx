import React, { useState } from 'react';
import { Check, Clock, Copy, FolderOpen, Trash2 } from 'lucide-react';
import { SectionHeader } from '../../components/forms/StudioControls';
import type { PromptHistoryEntry } from '../../types/lightbox';

interface HistoryViewProps {
  history: PromptHistoryEntry[];
  onOpenProject: (projectId: string) => void;
  onClearHistory: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  history,
  onOpenProject,
  onClearHistory,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const copyEntry = async (entry: PromptHistoryEntry) => {
    try {
      await navigator.clipboard.writeText(entry.promptText);
      setCopiedId(entry.id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Prompt History"
        description="Local record of saved prompt snapshots across your projects."
        rightSlot={
          history.length > 0 ? (
            confirmClear ? (
              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    onClearHistory();
                    setConfirmClear(false);
                  }}
                  className="font-semibold text-[var(--studio-danger)] hover:underline"
                >
                  Confirm Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="text-[var(--studio-muted)]"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 rounded-md border border-[var(--studio-border)] px-3 py-1.5 text-xs font-medium text-[var(--studio-muted)] hover:border-[var(--studio-danger)] hover:text-[var(--studio-danger)]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear History</span>
              </button>
            )
          ) : null
        }
      />

      {history.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[var(--studio-border)] bg-[var(--studio-surface)] p-8 text-center">
          <Clock className="mx-auto h-7 w-7 text-[var(--studio-muted)]" />
          <p className="mt-2 text-sm font-medium text-[var(--studio-text)]">
            No saved prompt snapshots yet
          </p>
          <p className="mt-1 text-xs text-[var(--studio-muted)]">
            Click &ldquo;Save Version&rdquo; inside the Prompt Composer to record milestones for any project.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((entry) => (
            <div
              key={entry.id}
              className="rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface)] p-4 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold text-[var(--studio-text)]">
                    {entry.projectName}
                  </div>
                  <div className="text-xs text-[var(--studio-muted)]">
                    {entry.workspace.replace('-', ' ')} · {entry.detailLevel} ·{' '}
                    {entry.profile} · {new Date(entry.createdAt).toLocaleString()}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => copyEntry(entry)}
                    className="inline-flex items-center gap-1 rounded border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-2.5 py-1 text-xs font-medium text-[var(--studio-text)] hover:border-[var(--studio-accent)]"
                  >
                    {copiedId === entry.id ? (
                      <Check className="h-3 w-3 text-[var(--studio-success)]" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    <span>{copiedId === entry.id ? 'Copied' : 'Copy'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenProject(entry.projectId)}
                    className="inline-flex items-center gap-1 rounded bg-[var(--studio-accent)] px-2.5 py-1 text-xs font-semibold text-[var(--studio-accent-contrast)]"
                  >
                    <FolderOpen className="h-3 w-3" />
                    <span>Open Project</span>
                  </button>
                </div>
              </div>
              <p className="rounded border border-[var(--studio-border)] bg-[var(--studio-surface-2)] p-3 text-xs leading-relaxed text-[var(--studio-text)]">
                {entry.promptText}
              </p>
              {entry.negativeText && (
                <div className="text-xs text-[var(--studio-muted)]">
                  <strong>Negative:</strong> {entry.negativeText}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
