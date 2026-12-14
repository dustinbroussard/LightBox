import React, { useMemo, useState } from 'react';
import { BookmarkPlus, Copy, Play, Trash2 } from 'lucide-react';
import { STARTER_PRESETS } from '../../data/presets/starterPresets';
import { SectionHeader } from '../../components/forms/StudioControls';
import type { Preset, ProjectDataSnapshot, WorkspaceType } from '../../types/lightbox';

interface PresetsViewProps {
  customPresets: Preset[];
  activeSnapshot: ProjectDataSnapshot | null;
  onApplyPreset: (preset: Preset) => void;
  onSaveCustomPreset: (preset: Preset) => void;
  onDeleteCustomPreset: (id: string) => void;
}

export const PresetsView: React.FC<PresetsViewProps> = ({
  customPresets,
  activeSnapshot,
  onApplyPreset,
  onSaveCustomPreset,
  onDeleteCustomPreset,
}) => {
  const [filter, setFilter] = useState<'all' | WorkspaceType>('all');
  const [presetName, setPresetName] = useState('');
  const [presetDesc, setPresetDesc] = useState('');

  const allPresets = useMemo(
    () => [...customPresets, ...STARTER_PRESETS],
    [customPresets]
  );

  const visiblePresets = useMemo(
    () =>
      allPresets.filter((p) => (filter === 'all' ? true : p.workspace === filter)),
    [allPresets, filter]
  );

  const handleSaveCurrent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSnapshot || !presetName.trim()) return;
    const now = Date.now();
    const newPreset: Preset = {
      id: `custom-preset-${now}`,
      name: presetName.trim(),
      workspace: activeSnapshot.workspace,
      category: 'Custom',
      description:
        presetDesc.trim() ||
        `Custom ${activeSnapshot.workspace.replace('-', ' ')} setup saved from workspace.`,
      isBuiltIn: false,
      createdAt: now,
      patch: {
        portrait: activeSnapshot.portrait,
        cinematic: activeSnapshot.cinematic,
        coverArt: activeSnapshot.coverArt,
        camera: activeSnapshot.camera,
        lighting: activeSnapshot.lighting,
        artDirection: activeSnapshot.artDirection,
      },
    };
    onSaveCustomPreset(newPreset);
    setPresetName('');
    setPresetDesc('');
  };

  const duplicateToCustom = (preset: Preset) => {
    const now = Date.now();
    onSaveCustomPreset({
      ...preset,
      id: `custom-preset-${now}-${Math.random().toString(36).slice(2, 5)}`,
      name: `${preset.name} (Custom Copy)`,
      category: 'Custom',
      isBuiltIn: false,
      createdAt: now,
    });
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Studio Presets Library"
        description="23 curated starter recipes across Portrait, Cinematic, and Cover Art—plus your own reusable custom setups."
      />

      {activeSnapshot && (
        <form
          onSubmit={handleSaveCurrent}
          className="rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface)] p-4 space-y-3"
        >
          <div className="text-xs font-semibold uppercase tracking-wide text-[var(--studio-accent)]">
            Save Current Studio Settings as Custom Preset ({activeSnapshot.workspace.replace('-', ' ')})
          </div>
          <div className="grid gap-2 sm:grid-cols-[1fr_1.4fr_auto]">
            <input
              type="text"
              placeholder="Preset name..."
              value={presetName}
              onChange={(e) => setPresetName(e.target.value)}
              className="rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-3 py-2 text-xs text-[var(--studio-text)]"
            />
            <input
              type="text"
              placeholder="Short description..."
              value={presetDesc}
              onChange={(e) => setPresetDesc(e.target.value)}
              className="rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-3 py-2 text-xs text-[var(--studio-text)]"
            />
            <button
              type="submit"
              disabled={!presetName.trim()}
              className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[var(--studio-accent)] px-3.5 py-2 text-xs font-semibold text-[var(--studio-accent-contrast)] disabled:opacity-40"
            >
              <BookmarkPlus className="h-3.5 w-3.5" />
              <span>Save Preset</span>
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-wrap gap-1.5">
        {(['all', 'portrait', 'cinematic', 'cover-art'] as const).map((ws) => (
          <button
            key={ws}
            type="button"
            onClick={() => setFilter(ws)}
            className={`rounded-md border px-3 py-1.5 text-xs font-medium capitalize ${
              filter === ws
                ? 'border-[var(--studio-accent)] bg-[var(--studio-accent)]/15 text-[var(--studio-accent)]'
                : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-muted)]'
            }`}
          >
            {ws === 'all'
              ? `All (${allPresets.length})`
              : ws.replace('-', ' ')}
          </button>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {visiblePresets.map((preset) => (
          <div
            key={preset.id}
            className="flex flex-col justify-between rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface)] p-4 space-y-3"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-[var(--studio-text)]">
                    {preset.name}
                  </h3>
                  <div className="mt-0.5 text-xs text-[var(--studio-muted)]">
                    {preset.category} · {preset.workspace.replace('-', ' ')}
                    {!preset.isBuiltIn ? ' · Custom' : ''}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onApplyPreset(preset)}
                  className="inline-flex items-center gap-1 rounded-md bg-[var(--studio-accent)] px-2.5 py-1.5 text-xs font-semibold text-[var(--studio-accent-contrast)] shrink-0"
                >
                  <Play className="h-3 w-3" />
                  <span>Apply</span>
                </button>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[var(--studio-muted)]">
                {preset.description}
              </p>
            </div>

            <div className="flex items-center gap-3 border-t border-[var(--studio-border)] pt-2.5 text-xs text-[var(--studio-muted)]">
              <button
                type="button"
                onClick={() => duplicateToCustom(preset)}
                className="inline-flex items-center gap-1 hover:text-[var(--studio-text)]"
              >
                <Copy className="h-3 w-3" />
                <span>Duplicate as Custom</span>
              </button>
              {!preset.isBuiltIn && (
                <button
                  type="button"
                  onClick={() => onDeleteCustomPreset(preset.id)}
                  className="ml-auto inline-flex items-center gap-1 hover:text-[var(--studio-danger)]"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Delete</span>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
