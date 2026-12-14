import React, { useState } from 'react';
import { Copy, Plus, Trash2, Users } from 'lucide-react';
import { SectionHeader, TextAreaField, TextField } from '../../components/forms/StudioControls';
import type { CharacterProfile, ReferenceAsset } from '../../types/lightbox';

interface CharacterLibraryViewProps {
  characters: CharacterProfile[];
  references: ReferenceAsset[];
  onSaveCharacter: (char: CharacterProfile) => void;
  onDeleteCharacter: (id: string) => void;
  onAttachToCurrentProject: (characterId: string) => void;
}

function emptyCharacter(): CharacterProfile {
  const now = Date.now();
  return {
    id: `char-${now}-${Math.random().toString(36).slice(2, 7)}`,
    name: '',
    shortDescription: '',
    facialCharacteristics: '',
    hair: '',
    eyes: '',
    complexion: '',
    buildAndProportions: '',
    distinctiveFeatures: '',
    tattoosAndMarks: '',
    typicalClothing: '',
    accessories: '',
    personality: '',
    typicalExpression: '',
    postureAndDemeanor: '',
    visualStyle: '',
    preferredPalette: '',
    continuityNotes: '',
    essentialTraits: [],
    referenceIds: [],
    createdAt: now,
    updatedAt: now,
  };
}

export const CharacterLibraryView: React.FC<CharacterLibraryViewProps> = ({
  characters,
  references,
  onSaveCharacter,
  onDeleteCharacter,
  onAttachToCurrentProject,
}) => {
  const [editing, setEditing] = useState<CharacterProfile | null>(null);
  const [traitInput, setTraitInput] = useState('');

  const startNew = () => {
    setEditing(emptyCharacter());
    setTraitInput('');
  };

  const handleDuplicate = (char: CharacterProfile) => {
    const now = Date.now();
    onSaveCharacter({
      ...char,
      id: `char-${now}-${Math.random().toString(36).slice(2, 7)}`,
      name: `${char.name} (Copy)`,
      createdAt: now,
      updatedAt: now,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.trim()) return;
    onSaveCharacter({
      ...editing,
      name: editing.name.trim(),
      updatedAt: Date.now(),
    });
    setEditing(null);
  };

  const addTrait = () => {
    if (!editing || !traitInput.trim()) return;
    if (!editing.essentialTraits.includes(traitInput.trim())) {
      setEditing({
        ...editing,
        essentialTraits: [...editing.essentialTraits, traitInput.trim()],
      });
    }
    setTraitInput('');
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Character Library"
        description="Save reusable character identities, essential traits, and reference portraits for multi-scene continuity."
        rightSlot={
          <button
            type="button"
            onClick={startNew}
            className="inline-flex items-center gap-1.5 rounded-md bg-[var(--studio-accent)] px-3 py-1.5 text-xs font-semibold text-[var(--studio-accent-contrast)] whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Character</span>
          </button>
        }
      />

      {editing && (
        <form
          onSubmit={handleSubmit}
          className="rounded-lg border border-[var(--studio-accent)]/50 bg-[var(--studio-surface)] p-5 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-[var(--studio-border)] pb-3">
            <h3 className="text-base font-semibold text-[var(--studio-text)]">
              {characters.some((c) => c.id === editing.id)
                ? `Edit ${editing.name}`
                : 'Create Character Profile'}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-xs text-[var(--studio-muted)] hover:text-[var(--studio-text)]"
            >
              Cancel
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Character Name *"
              value={editing.name}
              onChange={(v) => setEditing({ ...editing, name: v })}
              placeholder="e.g. Elena Vance"
            />
            <TextField
              label="Short Description"
              value={editing.shortDescription}
              onChange={(v) => setEditing({ ...editing, shortDescription: v })}
              placeholder="e.g. 34-year-old jazz pianist and documentary photographer"
            />
            <TextField
              label="Facial Characteristics"
              value={editing.facialCharacteristics}
              onChange={(v) => setEditing({ ...editing, facialCharacteristics: v })}
              placeholder="e.g. strong cheekbones, warm expressive eyes"
            />
            <TextField
              label="Hair"
              value={editing.hair}
              onChange={(v) => setEditing({ ...editing, hair: v })}
              placeholder="e.g. dark auburn shoulder-length waves"
            />
            <TextField
              label="Eyes"
              value={editing.eyes}
              onChange={(v) => setEditing({ ...editing, eyes: v })}
              placeholder="e.g. hazel green"
            />
            <TextField
              label="Complexion"
              value={editing.complexion}
              onChange={(v) => setEditing({ ...editing, complexion: v })}
              placeholder="e.g. warm olive with light nose freckles"
            />
            <TextField
              label="Build & Proportions"
              value={editing.buildAndProportions}
              onChange={(v) => setEditing({ ...editing, buildAndProportions: v })}
              placeholder="e.g. tall, lean posture"
            />
            <TextField
              label="Distinctive Features / Tattoos"
              value={editing.distinctiveFeatures}
              onChange={(v) => setEditing({ ...editing, distinctiveFeatures: v })}
              placeholder="e.g. faint brow scar, silver wire glasses"
            />
            <TextField
              label="Typical Clothing"
              value={editing.typicalClothing}
              onChange={(v) => setEditing({ ...editing, typicalClothing: v })}
              placeholder="e.g. charcoal turtleneck and vintage wool blazer"
            />
            <TextField
              label="Typical Expression & Posture"
              value={editing.typicalExpression}
              onChange={(v) => setEditing({ ...editing, typicalExpression: v })}
              placeholder="e.g. quiet, grounded confidence"
            />
          </div>

          <TextAreaField
            label="Continuity Notes"
            value={editing.continuityNotes}
            onChange={(v) => setEditing({ ...editing, continuityNotes: v })}
            rows={2}
            placeholder="Notes to keep consistent across projects..."
          />

          {/* Essential traits */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--studio-muted)]">
              Essential Continuity Traits (Never Drop)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={traitInput}
                onChange={(e) => setTraitInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTrait();
                  }
                }}
                placeholder="e.g. hazel eyes, brow scar..."
                className="min-w-0 flex-1 rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-3 py-1.5 text-xs text-[var(--studio-text)]"
              />
              <button
                type="button"
                onClick={addTrait}
                className="rounded-md border border-[var(--studio-border)] px-3 py-1.5 text-xs font-medium text-[var(--studio-text)]"
              >
                Add Trait
              </button>
            </div>
            {editing.essentialTraits.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {editing.essentialTraits.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        essentialTraits: editing.essentialTraits.filter((x) => x !== t),
                      })
                    }
                    className="rounded border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-2.5 py-1 text-xs text-[var(--studio-text)] hover:border-[var(--studio-danger)]"
                  >
                    {t} ×
                  </button>
                ))}
              </div>
            )}
          </div>

          {references.length > 0 && (
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--studio-muted)]">
                Linked Reference Images
              </label>
              <div className="flex flex-wrap gap-2">
                {references.map((ref) => {
                  const linked = editing.referenceIds.includes(ref.id);
                  return (
                    <button
                      key={ref.id}
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          referenceIds: linked
                            ? editing.referenceIds.filter((id) => id !== ref.id)
                            : [...editing.referenceIds, ref.id],
                        })
                      }
                      className={`inline-flex items-center gap-2 rounded border px-2.5 py-1.5 text-xs ${
                        linked
                          ? 'border-[var(--studio-accent)] bg-[var(--studio-accent)]/15 text-[var(--studio-accent)]'
                          : 'border-[var(--studio-border)] bg-[var(--studio-surface-2)] text-[var(--studio-muted)]'
                      }`}
                    >
                      <img
                        src={ref.dataUrl}
                        alt={ref.title}
                        className="h-5 w-5 rounded object-cover"
                      />
                      <span>{ref.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="submit"
              disabled={!editing.name.trim()}
              className="rounded-md bg-[var(--studio-accent)] px-4 py-2 text-xs font-semibold text-[var(--studio-accent-contrast)] disabled:opacity-40"
            >
              Save Character Profile
            </button>
          </div>
        </form>
      )}

      {characters.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[var(--studio-border)] bg-[var(--studio-surface)] p-8 text-center">
          <Users className="mx-auto h-7 w-7 text-[var(--studio-muted)]" />
          <p className="mt-2 text-sm font-medium text-[var(--studio-text)]">
            No character profiles saved yet
          </p>
          <p className="mt-1 text-xs text-[var(--studio-muted)]">
            Save recurring characters once and attach them to Portrait, Cinematic, or Cover Art projects with scene-specific overrides.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {characters.map((char) => (
            <div
              key={char.id}
              className="rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface)] p-4 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold text-[var(--studio-text)]">
                    {char.name}
                  </h3>
                  {char.shortDescription && (
                    <p className="text-xs text-[var(--studio-muted)]">
                      {char.shortDescription}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onAttachToCurrentProject(char.id)}
                  className="rounded-md bg-[var(--studio-accent)] px-2.5 py-1 text-xs font-semibold text-[var(--studio-accent-contrast)] shrink-0"
                >
                  Use in Active Project
                </button>
              </div>
              {char.essentialTraits.length > 0 && (
                <div className="text-xs text-[var(--studio-muted)]">
                  Essential traits: {char.essentialTraits.join(' · ')}
                </div>
              )}
              <div className="flex items-center gap-3 border-t border-[var(--studio-border)] pt-2.5 text-xs text-[var(--studio-muted)]">
                <button
                  type="button"
                  onClick={() => setEditing(char)}
                  className="hover:text-[var(--studio-text)]"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDuplicate(char)}
                  className="inline-flex items-center gap-1 hover:text-[var(--studio-text)]"
                >
                  <Copy className="h-3 w-3" />
                  <span>Duplicate</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteCharacter(char.id)}
                  className="ml-auto inline-flex items-center gap-1 hover:text-[var(--studio-danger)]"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
