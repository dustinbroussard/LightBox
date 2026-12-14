import React from 'react';
import { EDITING_OPERATION_OPTIONS } from '../../data/catalogs';
import {
  MultiSelectButtons,
  SectionHeader,
  TextAreaField,
  TextField,
  ToggleControl,
} from '../../components/forms/StudioControls';
import type { EditingSettings } from '../../types/lightbox';

interface EditingPanelProps {
  editing: EditingSettings;
  onChange: (next: EditingSettings) => void;
  onReset: () => void;
}

const PRESERVATION_LOCK_ITEMS: {
  key: keyof EditingSettings['preservationLocks'];
  label: string;
}[] = [
  { key: 'facialIdentity', label: 'Preserve facial identity' },
  { key: 'recognizableFeatures', label: 'Preserve recognizable facial features' },
  { key: 'complexionAndUndertones', label: 'Preserve complexion & skin undertones' },
  { key: 'hairDetails', label: 'Preserve hair details' },
  { key: 'eyeColor', label: 'Preserve eye color' },
  { key: 'tattoosPlacement', label: 'Preserve tattoos & exact placement' },
  { key: 'bodyProportions', label: 'Preserve natural body proportions' },
  { key: 'existingAccessories', label: 'Preserve existing accessories' },
  { key: 'clothingUnlessChanged', label: 'Preserve clothing unless altered' },
  { key: 'backgroundUnlessChanged', label: 'Preserve background unless altered' },
  { key: 'imageFraming', label: 'Preserve original framing' },
  { key: 'allUnrequestedDetails', label: 'Keep all unrequested details unchanged' },
];

export const EditingPanel: React.FC<EditingPanelProps> = ({
  editing,
  onChange,
  onReset,
}) => {
  const update = (patch: Partial<EditingSettings>) =>
    onChange({ ...editing, ...patch });

  const toggleLock = (key: keyof EditingSettings['preservationLocks']) => {
    update({
      preservationLocks: {
        ...editing.preservationLocks,
        [key]: !editing.preservationLocks[key],
      },
    });
  };

  return (
    <section className="space-y-5">
      <SectionHeader
        title="Image Editing & Preservation"
        description="Structure clear edit instructions separating what changes from what must remain faithful to your source image."
        onReset={onReset}
      />

      <ToggleControl
        label="Enable Image Editing Directives"
        description="Activate when modifying an existing reference image rather than generating purely from scratch."
        checked={editing.enabled}
        onChange={(checked) => update({ enabled: checked })}
      />

      {editing.enabled && (
        <div className="space-y-5 pt-1">
          <MultiSelectButtons
            label="Editing Operations"
            selected={editing.operations}
            onChange={(vals) => update({ operations: vals })}
            options={EDITING_OPERATION_OPTIONS}
          />

          {editing.operations.includes('other custom edit') && (
            <TextField
              label="Custom Edit Instruction"
              value={editing.customEditInstruction}
              onChange={(v) => update({ customEditInstruction: v })}
              placeholder="e.g. change daylight wall shadows to late-afternoon golden window rays"
            />
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <TextAreaField
              label="What Should Change"
              value={editing.whatShouldChange}
              onChange={(v) => update({ whatShouldChange: v })}
              placeholder="Describe specific alterations clearly..."
              rows={3}
            />
            <TextAreaField
              label="What Must Remain Unchanged"
              value={editing.whatMustRemainUnchanged}
              onChange={(v) => update({ whatMustRemainUnchanged: v })}
              placeholder="List identity traits, lighting continuity, or scene elements to protect..."
              rows={3}
            />
          </div>

          <TextField
            label="Details That Must Stay Consistent"
            value={editing.consistentDetailsNote}
            onChange={(v) => update({ consistentDetailsNote: v })}
            placeholder="e.g. vintage silver ring on left hand, brow scar, natural skin pores"
          />

          <div className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wide text-[var(--studio-muted)]">
              Preservation Locks
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {PRESERVATION_LOCK_ITEMS.map((item) => (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-center gap-2.5 rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-3 py-2 text-xs text-[var(--studio-text)]"
                >
                  <input
                    type="checkbox"
                    checked={editing.preservationLocks[item.key]}
                    onChange={() => toggleLock(item.key)}
                    className="h-3.5 w-3.5 accent-[var(--studio-accent)]"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
