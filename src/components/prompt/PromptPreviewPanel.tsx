import React, { useState } from 'react';
import {
  AlertTriangle,
  BookmarkPlus,
  Check,
  Copy,
  Download,
  FileText,
  GitCompare,
  PanelRightClose,
  RefreshCw,
} from 'lucide-react';
import type {
  ConflictWarning,
  GeneratedPromptOutput,
  OutputSettings,
  ProjectDataSnapshot,
  PromptDetailLevel,
  PromptProfileId,
  PromptVersion,
} from '../../types/lightbox';
import { VersionCompareModal } from './VersionCompareModal';

interface PromptPreviewPanelProps {
  projectName: string;
  output: GeneratedPromptOutput;
  outputSettings: OutputSettings;
  conflicts: ConflictWarning[];
  versions: PromptVersion[];
  onChangeOutputSettings: (patch: Partial<OutputSettings>) => void;
  onApplyConflictFix: (
    resolver: (snap: ProjectDataSnapshot) => ProjectDataSnapshot
  ) => void;
  onSaveVersion: (label: string) => void;
  onRestoreVersion: (version: PromptVersion) => void;
  onExportTxt: () => void;
  onExportJson: () => void;
  onCollapse?: () => void;
}

const DETAIL_LEVELS: { id: PromptDetailLevel; label: string }[] = [
  { id: 'concise', label: 'Concise' },
  { id: 'standard', label: 'Standard' },
  { id: 'detailed', label: 'Detailed' },
  { id: 'technical', label: 'Technical' },
];

const OUTPUT_PROFILES: { id: PromptProfileId; label: string }[] = [
  { id: 'neutral', label: 'Neutral Natural Language' },
  { id: 'openai', label: 'OpenAI-Style Descriptive' },
  { id: 'nano-banana', label: 'Nano-Banana / Structured Edit' },
  { id: 'custom', label: 'Custom Profile' },
];

export const PromptPreviewPanel: React.FC<PromptPreviewPanelProps> = ({
  projectName,
  output,
  outputSettings,
  conflicts,
  versions,
  onChangeOutputSettings,
  onApplyConflictFix,
  onSaveVersion,
  onRestoreVersion,
  onExportTxt,
  onExportJson,
  onCollapse,
}) => {
  const [copiedMode, setCopiedMode] = useState<'prompt' | 'negative' | 'complete' | null>(null);
  const [confirmRegenerate, setConfirmRegenerate] = useState(false);
  const [showCompare, setShowCompare] = useState(false);
  const [versionSavedFeedback, setVersionSavedFeedback] = useState(false);

  const isManualOverride = outputSettings.manualOverrideText !== null;
  const displayedPrompt = isManualOverride
    ? outputSettings.manualOverrideText!
    : output.promptText;

  const copyText = async (
    text: string,
    mode: 'prompt' | 'negative' | 'complete'
  ) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMode(mode);
      setTimeout(() => setCopiedMode(null), 1800);
    } catch {
      // Fallback no-op
    }
  };

  const handleSaveSnapshot = () => {
    const label = `Snapshot v${versions.length + 1}`;
    onSaveVersion(label);
    setVersionSavedFeedback(true);
    setTimeout(() => setVersionSavedFeedback(false), 1600);
  };

  return (
    <aside className="flex h-full flex-col bg-[var(--studio-surface)]">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--studio-border)] px-4 py-3">
        <div className="min-w-0">
          <div className="text-xs font-semibold uppercase tracking-wide text-[var(--studio-accent)]">
            Live Prompt Composer
          </div>
          <div className="truncate text-xs text-[var(--studio-muted)]">
            {projectName} · {output.wordCount} words · {output.charCount} chars
          </div>
        </div>
        {onCollapse && (
          <button
            type="button"
            onClick={onCollapse}
            aria-label="Collapse prompt preview"
            className="rounded p-1.5 text-[var(--studio-muted)] hover:bg-[var(--studio-surface-2)] hover:text-[var(--studio-text)]"
          >
            <PanelRightClose className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Detail Level & Profile */}
        <div className="space-y-3">
          <div>
            <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--studio-muted)]">
              Detail Level
            </div>
            <div className="grid grid-cols-4 gap-1">
              {DETAIL_LEVELS.map((lvl) => {
                const active = outputSettings.detailLevel === lvl.id;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => onChangeOutputSettings({ detailLevel: lvl.id })}
                    className={`rounded border py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'border-[var(--studio-accent)] bg-[var(--studio-accent)]/15 text-[var(--studio-accent)]'
                        : 'border-[var(--studio-border)] bg-[var(--studio-surface-2)] text-[var(--studio-muted)] hover:text-[var(--studio-text)]'
                    }`}
                  >
                    {lvl.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="prompt-profile-select"
              className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[var(--studio-muted)]"
            >
              Output Profile
            </label>
            <select
              id="prompt-profile-select"
              value={outputSettings.profile}
              onChange={(e) =>
                onChangeOutputSettings({
                  profile: e.target.value as PromptProfileId,
                })
              }
              className="w-full rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-2.5 py-1.5 text-xs text-[var(--studio-text)] focus:border-[var(--studio-accent)] focus:outline-none"
            >
              {OUTPUT_PROFILES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          {outputSettings.profile === 'custom' && (
            <div className="grid gap-2">
              <input
                type="text"
                placeholder="Custom prefix..."
                value={outputSettings.customProfilePrefix}
                onChange={(e) =>
                  onChangeOutputSettings({ customProfilePrefix: e.target.value })
                }
                className="w-full rounded border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-2.5 py-1.5 text-xs text-[var(--studio-text)]"
              />
              <input
                type="text"
                placeholder="Custom suffix..."
                value={outputSettings.customProfileSuffix}
                onChange={(e) =>
                  onChangeOutputSettings({ customProfileSuffix: e.target.value })
                }
                className="w-full rounded border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-2.5 py-1.5 text-xs text-[var(--studio-text)]"
              />
            </div>
          )}
        </div>

        {/* Non-blocking Conflict Warnings */}
        {conflicts.length > 0 && (
          <div className="space-y-2">
            {conflicts.map((conflict) => (
              <div
                key={conflict.id}
                role="alert"
                className="rounded-md border border-[var(--studio-warning)]/50 bg-[var(--studio-warning)]/10 p-3 text-xs"
              >
                <div className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--studio-warning)]" />
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-[var(--studio-text)]">
                      {conflict.title}
                    </div>
                    <p className="mt-0.5 text-[var(--studio-muted)]">
                      {conflict.description}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onApplyConflictFix(conflict.resolve)}
                        className="rounded border border-[var(--studio-warning)] px-2 py-1 text-[11px] font-medium text-[var(--studio-warning)] hover:bg-[var(--studio-warning)]/15"
                      >
                        {conflict.resolutionLabel}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onChangeOutputSettings({
                            ignoredConflictIds: [
                              ...outputSettings.ignoredConflictIds,
                              conflict.id,
                            ],
                          })
                        }
                        className="text-[11px] text-[var(--studio-muted)] hover:text-[var(--studio-text)]"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Main Prompt Editor */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--studio-muted)]">
              {isManualOverride ? 'Manual Prompt Override Active' : 'Generated Prompt'}
            </span>
            {isManualOverride && !confirmRegenerate && (
              <button
                type="button"
                onClick={() => setConfirmRegenerate(true)}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--studio-accent)] hover:underline"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Regenerate from Controls</span>
              </button>
            )}
          </div>

          {confirmRegenerate && (
            <div className="rounded-md border border-[var(--studio-warning)]/50 bg-[var(--studio-warning)]/10 p-2.5 text-xs">
              <p className="text-[var(--studio-text)]">
                Replace your manual prompt edits with freshly generated text from the studio controls?
              </p>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onChangeOutputSettings({ manualOverrideText: null });
                    setConfirmRegenerate(false);
                  }}
                  className="rounded bg-[var(--studio-accent)] px-2.5 py-1 text-[11px] font-semibold text-[var(--studio-accent-contrast)]"
                >
                  Confirm Regenerate
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmRegenerate(false)}
                  className="rounded border border-[var(--studio-border)] px-2.5 py-1 text-[11px] text-[var(--studio-muted)]"
                >
                  Keep Manual Edits
                </button>
              </div>
            </div>
          )}

          <textarea
            aria-label="Prompt text preview"
            value={displayedPrompt}
            onChange={(e) =>
              onChangeOutputSettings({ manualOverrideText: e.target.value })
            }
            placeholder="Select studio controls on the left to build a coherent visual prompt..."
            rows={10}
            className="w-full rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] p-3 text-sm leading-relaxed text-[var(--studio-text)] placeholder:text-[var(--studio-muted)]/60 focus:border-[var(--studio-accent)] focus:outline-none"
          />
        </div>

        {/* Negative Instructions */}
        <div className="space-y-1.5">
          <label
            htmlFor="negative-instructions-input"
            className="block text-[11px] font-semibold uppercase tracking-wide text-[var(--studio-muted)]"
          >
            Negative Instructions (Separate)
          </label>
          <textarea
            id="negative-instructions-input"
            value={outputSettings.negativeInstructions}
            onChange={(e) =>
              onChangeOutputSettings({ negativeInstructions: e.target.value })
            }
            placeholder="Things to avoid: e.g. extra fingers, plastic skin, distorted typography, harsh flash glare..."
            rows={3}
            className="w-full rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] p-2.5 text-xs leading-relaxed text-[var(--studio-text)] placeholder:text-[var(--studio-muted)]/60 focus:border-[var(--studio-accent)] focus:outline-none"
          />
        </div>
      </div>

      {/* Action Footer */}
      <div className="border-t border-[var(--studio-border)] p-3 space-y-2 bg-[var(--studio-surface)]">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => copyText(displayedPrompt, 'prompt')}
            disabled={!displayedPrompt}
            className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[var(--studio-accent)] px-3 py-2 text-xs font-semibold text-[var(--studio-accent-contrast)] disabled:opacity-40"
          >
            {copiedMode === 'prompt' ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>{copiedMode === 'prompt' ? 'Copied Prompt' : 'Copy Prompt'}</span>
          </button>
          <button
            type="button"
            onClick={() => copyText(output.completeText, 'complete')}
            disabled={!displayedPrompt}
            className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-3 py-2 text-xs font-medium text-[var(--studio-text)] hover:border-[var(--studio-accent)] disabled:opacity-40"
          >
            {copiedMode === 'complete' ? (
              <Check className="h-3.5 w-3.5 text-[var(--studio-success)]" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>{copiedMode === 'complete' ? 'Copied All' : 'Copy Complete'}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleSaveSnapshot}
            className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[var(--studio-border)] px-2.5 py-1.5 text-xs font-medium text-[var(--studio-text)] hover:border-[var(--studio-accent)]"
          >
            <BookmarkPlus className="h-3.5 w-3.5 text-[var(--studio-accent)]" />
            <span>{versionSavedFeedback ? 'Saved!' : 'Save Version'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowCompare(true)}
            className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[var(--studio-border)] px-2.5 py-1.5 text-xs font-medium text-[var(--studio-text)] hover:border-[var(--studio-accent)]"
          >
            <GitCompare className="h-3.5 w-3.5" />
            <span>Compare ({versions.length})</span>
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5 text-xs">
          <button
            type="button"
            onClick={() => copyText(output.negativeText, 'negative')}
            disabled={!output.negativeText}
            className="text-[var(--studio-muted)] hover:text-[var(--studio-text)] disabled:opacity-40"
          >
            {copiedMode === 'negative' ? 'Copied Negative' : 'Copy Negative'}
          </button>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExportTxt}
              className="inline-flex items-center gap-1 text-[var(--studio-muted)] hover:text-[var(--studio-text)]"
            >
              <FileText className="h-3 w-3" />
              <span>TXT</span>
            </button>
            <button
              type="button"
              onClick={onExportJson}
              className="inline-flex items-center gap-1 text-[var(--studio-muted)] hover:text-[var(--studio-text)]"
            >
              <Download className="h-3 w-3" />
              <span>JSON</span>
            </button>
          </div>
        </div>
      </div>

      {showCompare && (
        <VersionCompareModal
          versions={versions}
          onClose={() => setShowCompare(false)}
          onRestoreVersion={onRestoreVersion}
        />
      )}
    </aside>
  );
};
