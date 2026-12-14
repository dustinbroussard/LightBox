import React, { useMemo, useState } from 'react';
import { GitCompare, X } from 'lucide-react';
import { comparePromptVersions } from '../../services/prompt-engine/promptEngine';
import type { PromptVersion } from '../../types/lightbox';

interface VersionCompareModalProps {
  versions: PromptVersion[];
  onClose: () => void;
  onRestoreVersion: (version: PromptVersion) => void;
}

export const VersionCompareModal: React.FC<VersionCompareModalProps> = ({
  versions,
  onClose,
  onRestoreVersion,
}) => {
  const [idA, setIdA] = useState<string>(versions[1]?.id ?? versions[0]?.id ?? '');
  const [idB, setIdB] = useState<string>(versions[0]?.id ?? '');

  const versionA = versions.find((v) => v.id === idA);
  const versionB = versions.find((v) => v.id === idB);

  const comparison = useMemo(() => {
    if (!versionA || !versionB) return null;
    return comparePromptVersions(versionA, versionB);
  }, [versionA, versionB]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-versions-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-3xl flex-col rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[var(--studio-border)] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <GitCompare className="h-4 w-4 text-[var(--studio-accent)]" />
            <h3
              id="compare-versions-title"
              className="text-base font-semibold text-[var(--studio-text)]"
            >
              Compare Prompt Versions
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison"
            className="rounded p-1 text-[var(--studio-muted)] hover:bg-[var(--studio-surface-2)] hover:text-[var(--studio-text)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-5">
          {versions.length < 2 ? (
            <p className="text-sm text-[var(--studio-muted)]">
              Save at least two prompt snapshots in this project to compare changes side by side.
            </p>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--studio-muted)] mb-1">
                    Version A (Baseline)
                  </label>
                  <select
                    aria-label="Version A"
                    value={idA}
                    onChange={(e) => setIdA(e.target.value)}
                    className="w-full rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-3 py-2 text-sm text-[var(--studio-text)]"
                  >
                    {versions.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.label} ({new Date(v.createdAt).toLocaleTimeString()})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--studio-muted)] mb-1">
                    Version B (Updated)
                  </label>
                  <select
                    aria-label="Version B"
                    value={idB}
                    onChange={(e) => setIdB(e.target.value)}
                    className="w-full rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-3 py-2 text-sm text-[var(--studio-text)]"
                  >
                    {versions.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.label} ({new Date(v.createdAt).toLocaleTimeString()})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {comparison && (
                <>
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wide text-[var(--studio-muted)] mb-2">
                      Changed Studio Settings ({comparison.changedSettings.length})
                    </div>
                    {comparison.changedSettings.length === 0 ? (
                      <p className="text-xs text-[var(--studio-muted)]">
                        No tracked camera, lighting, or art-direction settings differ between these snapshots.
                      </p>
                    ) : (
                      <div className="divide-y divide-[var(--studio-border)] rounded-md border border-[var(--studio-border)]">
                        {comparison.changedSettings.map((chg) => (
                          <div
                            key={chg.area}
                            className="grid grid-cols-3 gap-3 px-3 py-2 text-xs"
                          >
                            <span className="font-medium text-[var(--studio-text)]">
                              {chg.area}
                            </span>
                            <span className="text-[var(--studio-danger)] line-through">
                              {chg.from}
                            </span>
                            <span className="text-[var(--studio-success)]">
                              {chg.to}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wide text-[var(--studio-muted)] mb-2">
                      Prompt Text Differences
                    </div>
                    <div className="space-y-1.5 rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] p-3 text-xs leading-relaxed">
                      {comparison.promptDiff.map((line, i) => (
                        <div
                          key={`${line.type}-${i}`}
                          className={
                            line.type === 'removed'
                              ? 'rounded bg-red-500/10 px-2 py-1 text-[var(--studio-danger)]'
                              : line.type === 'added'
                                ? 'rounded bg-emerald-500/10 px-2 py-1 text-[var(--studio-success)]'
                                : 'px-2 py-0.5 text-[var(--studio-muted)]'
                          }
                        >
                          <span className="mr-2 font-mono-studio font-semibold">
                            {line.type === 'removed' ? '−' : line.type === 'added' ? '+' : '·'}
                          </span>
                          {line.text}
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-[var(--studio-border)] px-5 py-3">
          {versionB && (
            <button
              type="button"
              onClick={() => {
                onRestoreVersion(versionB);
                onClose();
              }}
              className="rounded-md border border-[var(--studio-border)] px-3 py-1.5 text-xs font-medium text-[var(--studio-text)] hover:border-[var(--studio-accent)]"
            >
              Restore Version B
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="ml-auto rounded-md bg-[var(--studio-accent)] px-4 py-1.5 text-xs font-semibold text-[var(--studio-accent-contrast)]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
