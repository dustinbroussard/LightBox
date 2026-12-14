import React, { useState } from 'react';
import { Image as ImageIcon, Plus, Trash2, Users } from 'lucide-react';
import { REFERENCE_PURPOSES } from '../../data/catalogs';
import type {
  CharacterProfile,
  ProjectCharacterOverride,
  ProjectReferenceAttachment,
  ReferenceAsset,
  ReferencePurpose,
} from '../../types/lightbox';

interface ProjectAttachmentsPanelProps {
  characters: CharacterProfile[];
  references: ReferenceAsset[];
  characterAttachments: ProjectCharacterOverride[];
  referenceAttachments: ProjectReferenceAttachment[];
  onChangeCharacters: (next: ProjectCharacterOverride[]) => void;
  onChangeReferences: (next: ProjectReferenceAttachment[]) => void;
  onNavigateSection: (section: 'characters' | 'references') => void;
}

export const ProjectAttachmentsPanel: React.FC<ProjectAttachmentsPanelProps> = ({
  characters,
  references,
  characterAttachments,
  referenceAttachments,
  onChangeCharacters,
  onChangeReferences,
  onNavigateSection,
}) => {
  const [selectedCharId, setSelectedCharId] = useState('');
  const [selectedRefId, setSelectedRefId] = useState('');
  const [selectedPurpose, setSelectedPurpose] = useState<ReferencePurpose>('identity');

  const attachCharacter = () => {
    if (!selectedCharId) return;
    if (characterAttachments.some((c) => c.characterId === selectedCharId)) return;
    onChangeCharacters([
      ...characterAttachments,
      {
        characterId: selectedCharId,
        overrideClothing: '',
        overrideExpression: '',
        overridePose: '',
        overrideNotes: '',
      },
    ]);
    setSelectedCharId('');
  };

  const attachReference = () => {
    if (!selectedRefId) return;
    onChangeReferences([
      ...referenceAttachments,
      {
        referenceId: selectedRefId,
        purpose: selectedPurpose,
        customNotes: '',
      },
    ]);
    setSelectedRefId('');
  };

  return (
    <div className="space-y-4">
      {/* Attached Characters */}
      <div className="rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[var(--studio-accent)]" />
            <h3 className="text-sm font-semibold text-[var(--studio-text)]">
              Attached Characters ({characterAttachments.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigateSection('characters')}
            className="text-xs font-medium text-[var(--studio-accent)] hover:underline"
          >
            Manage Character Library
          </button>
        </div>

        {characters.length === 0 ? (
          <p className="text-xs text-[var(--studio-muted)]">
            No saved characters yet. Create reusable profiles in the Character Library to keep subjects consistent across scenes.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Choose saved character"
              value={selectedCharId}
              onChange={(e) => setSelectedCharId(e.target.value)}
              className="min-w-0 flex-1 rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-2.5 py-1.5 text-xs text-[var(--studio-text)]"
            >
              <option value="">Select character to attach...</option>
              {characters.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={attachCharacter}
              disabled={!selectedCharId}
              className="inline-flex items-center gap-1 rounded-md bg-[var(--studio-accent)] px-3 py-1.5 text-xs font-semibold text-[var(--studio-accent-contrast)] disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Attach</span>
            </button>
          </div>
        )}

        {characterAttachments.length > 0 && (
          <div className="space-y-3 pt-1">
            {characterAttachments.map((att) => {
              const char = characters.find((c) => c.id === att.characterId);
              if (!char) return null;
              const updateAtt = (patch: Partial<ProjectCharacterOverride>) =>
                onChangeCharacters(
                  characterAttachments.map((item) =>
                    item.characterId === att.characterId ? { ...item, ...patch } : item
                  )
                );
              return (
                <div
                  key={att.characterId}
                  className="rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] p-3 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-medium text-[var(--studio-text)]">
                        {char.name}
                      </div>
                      {char.shortDescription && (
                        <div className="text-xs text-[var(--studio-muted)]">
                          {char.shortDescription}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeCharacters(
                          characterAttachments.filter((c) => c.characterId !== att.characterId)
                        )
                      }
                      aria-label={`Detach ${char.name}`}
                      className="rounded p-1 text-[var(--studio-muted)] hover:text-[var(--studio-danger)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-3">
                    <input
                      type="text"
                      placeholder="Scene clothing override..."
                      value={att.overrideClothing}
                      onChange={(e) => updateAtt({ overrideClothing: e.target.value })}
                      className="rounded border border-[var(--studio-border)] bg-[var(--studio-surface)] px-2.5 py-1.5 text-xs text-[var(--studio-text)]"
                    />
                    <input
                      type="text"
                      placeholder="Scene expression override..."
                      value={att.overrideExpression}
                      onChange={(e) => updateAtt({ overrideExpression: e.target.value })}
                      className="rounded border border-[var(--studio-border)] bg-[var(--studio-surface)] px-2.5 py-1.5 text-xs text-[var(--studio-text)]"
                    />
                    <input
                      type="text"
                      placeholder="Scene pose/action override..."
                      value={att.overridePose}
                      onChange={(e) => updateAtt({ overridePose: e.target.value })}
                      className="rounded border border-[var(--studio-border)] bg-[var(--studio-surface)] px-2.5 py-1.5 text-xs text-[var(--studio-text)]"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Attached Reference Images */}
      <div className="rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ImageIcon className="h-4 w-4 text-[var(--studio-accent)]" />
            <h3 className="text-sm font-semibold text-[var(--studio-text)]">
              Attached Visual References ({referenceAttachments.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigateSection('references')}
            className="text-xs font-medium text-[var(--studio-accent)] hover:underline"
          >
            Open Reference Library
          </button>
        </div>

        {references.length === 0 ? (
          <p className="text-xs text-[var(--studio-muted)]">
            Import local reference images into the Reference Library to attach them with explicit numbered roles (e.g. Reference 1 supplies identity, Reference 2 supplies clothing).
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Choose reference asset"
              value={selectedRefId}
              onChange={(e) => setSelectedRefId(e.target.value)}
              className="min-w-0 flex-1 rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-2.5 py-1.5 text-xs text-[var(--studio-text)]"
            >
              <option value="">Select reference image...</option>
              {references.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title} ({r.category})
                </option>
              ))}
            </select>
            <select
              aria-label="Reference purpose"
              value={selectedPurpose}
              onChange={(e) => setSelectedPurpose(e.target.value as ReferencePurpose)}
              className="rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-2.5 py-1.5 text-xs text-[var(--studio-text)]"
            >
              {REFERENCE_PURPOSES.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={attachReference}
              disabled={!selectedRefId}
              className="inline-flex items-center gap-1 rounded-md bg-[var(--studio-accent)] px-3 py-1.5 text-xs font-semibold text-[var(--studio-accent-contrast)] disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Attach</span>
            </button>
          </div>
        )}

        {referenceAttachments.length > 0 && (
          <div className="space-y-2 pt-1">
            {referenceAttachments.map((att, index) => {
              const asset = references.find((r) => r.id === att.referenceId);
              return (
                <div
                  key={`${att.referenceId}-${index}`}
                  className="flex items-start gap-3 rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] p-2.5"
                >
                  {asset && (
                    <img
                      src={asset.dataUrl}
                      alt={asset.title}
                      className="h-12 w-12 shrink-0 rounded object-cover border border-[var(--studio-border)]"
                    />
                  )}
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs font-semibold text-[var(--studio-text)]">
                        Reference {index + 1}: {asset?.title ?? 'Missing asset'}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onChangeReferences(
                            referenceAttachments.filter((_, i) => i !== index)
                          )
                        }
                        aria-label={`Remove reference ${index + 1}`}
                        className="text-[var(--studio-muted)] hover:text-[var(--studio-danger)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <select
                        aria-label={`Purpose for Reference ${index + 1}`}
                        value={att.purpose}
                        onChange={(e) =>
                          onChangeReferences(
                            referenceAttachments.map((item, i) =>
                              i === index
                                ? { ...item, purpose: e.target.value as ReferencePurpose }
                                : item
                            )
                          )
                        }
                        className="rounded border border-[var(--studio-border)] bg-[var(--studio-surface)] px-2 py-1 text-xs text-[var(--studio-text)]"
                      >
                        {REFERENCE_PURPOSES.map((p) => (
                          <option key={p.value} value={p.value}>
                            {p.label}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        placeholder="Notes (e.g. match jacket cut only)..."
                        value={att.customNotes}
                        onChange={(e) =>
                          onChangeReferences(
                            referenceAttachments.map((item, i) =>
                              i === index ? { ...item, customNotes: e.target.value } : item
                            )
                          )
                        }
                        className="rounded border border-[var(--studio-border)] bg-[var(--studio-surface)] px-2 py-1 text-xs text-[var(--studio-text)]"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
