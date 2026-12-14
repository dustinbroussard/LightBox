import React, { useState } from 'react';
import { AlertCircle, Plus, X } from 'lucide-react';
import {
  ARTWORK_PURPOSE_OPTIONS,
  COVER_ASPECT_RATIOS,
  COVER_CONCEPT_APPROACHES,
  COVER_VISUAL_STYLES,
  TYPOGRAPHY_PLACEMENTS,
  TYPOGRAPHY_STYLES,
  TYPOGRAPHY_TREATMENTS,
} from '../../data/catalogs';
import {
  createDefaultArtDirection,
  createDefaultCameraSettings,
  createDefaultCoverArtSettings,
  createDefaultLightingSettings,
} from '../../data/defaults';
import {
  ExpandablePanel,
  SectionHeader,
  SelectField,
  TextAreaField,
  TextField,
  ToggleControl,
  isModeAtLeast,
} from '../../components/forms/StudioControls';
import { ArtDirectionPanel } from '../../features/art-direction/ArtDirectionPanel';
import { CameraPanel } from '../../features/camera/CameraPanel';
import { LightingPanel } from '../../features/lighting/LightingPanel';
import { ProjectAttachmentsPanel } from '../../features/projects/ProjectAttachmentsPanel';
import type {
  CharacterProfile,
  ComplexityMode,
  CoverArtSettings,
  ProjectDataSnapshot,
  ReferenceAsset,
} from '../../types/lightbox';

type CoverTab =
  | 'purpose'
  | 'metaphor'
  | 'hierarchy'
  | 'typography'
  | 'camera'
  | 'lighting'
  | 'art';

const COVER_TABS: { id: CoverTab; label: string }[] = [
  { id: 'purpose', label: 'Purpose & Format' },
  { id: 'metaphor', label: 'Visual Metaphor' },
  { id: 'hierarchy', label: 'Hierarchy & Readability' },
  { id: 'typography', label: 'Typography' },
  { id: 'camera', label: 'Camera & Framing' },
  { id: 'lighting', label: 'Lighting' },
  { id: 'art', label: 'Art Direction' },
];

interface CoverArtWorkspaceProps {
  data: ProjectDataSnapshot;
  complexityMode: ComplexityMode;
  characters: CharacterProfile[];
  references: ReferenceAsset[];
  onChange: (next: ProjectDataSnapshot) => void;
  onNavigateSection: (section: 'characters' | 'references') => void;
  onOpenGuideSection: (guideId: string) => void;
}

export const CoverArtWorkspace: React.FC<CoverArtWorkspaceProps> = ({
  data,
  complexityMode,
  characters,
  references,
  onChange,
  onNavigateSection,
  onOpenGuideSection,
}) => {
  const [tab, setTab] = useState<CoverTab>('purpose');
  const ca = data.coverArt;

  const updateCover = (patch: Partial<CoverArtSettings>) =>
    onChange({ ...data, coverArt: { ...ca, ...patch } });

  const updateMetaphor = (patch: Partial<CoverArtSettings['metaphor']>) =>
    updateCover({ metaphor: { ...ca.metaphor, ...patch } });

  const updateHierarchy = (patch: Partial<CoverArtSettings['hierarchy']>) =>
    updateCover({ hierarchy: { ...ca.hierarchy, ...patch } });

  const updateTypo = (patch: Partial<CoverArtSettings['typography']>) =>
    updateCover({ typography: { ...ca.typography, ...patch } });

  const addSecondarySymbol = () => {
    const sym = ca.metaphor.newSymbolInput.trim();
    if (!sym) return;
    if (!ca.metaphor.secondarySymbols.includes(sym)) {
      updateMetaphor({
        secondarySymbols: [...ca.metaphor.secondarySymbols, sym],
        newSymbolInput: '',
      });
    } else {
      updateMetaphor({ newSymbolInput: '' });
    }
  };

  const selectedRatio =
    COVER_ASPECT_RATIOS.find((r) => r.value === ca.aspectRatio) ??
    COVER_ASPECT_RATIOS[0];

  return (
    <div className="space-y-6">
      <div
        role="tablist"
        aria-label="Cover art studio sections"
        className="flex flex-wrap gap-1.5 border-b border-[var(--studio-border)] pb-3"
      >
        {COVER_TABS.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? 'border-[var(--studio-accent)] bg-[var(--studio-accent)]/15 text-[var(--studio-accent)]'
                  : 'border-[var(--studio-border)] bg-[var(--studio-surface-2)] text-[var(--studio-muted)] hover:text-[var(--studio-text)]'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'purpose' && (
        <div className="space-y-5">
          <SectionHeader
            title="Artwork Purpose, Aspect Ratio & Visual Style"
            description="Choose release format, frame proportions with streaming context, and artistic direction."
            onReset={() =>
              onChange({ ...data, coverArt: createDefaultCoverArtSettings() })
            }
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField
              label="Artwork Purpose"
              value={ca.artworkPurpose}
              onChange={(v) => updateCover({ artworkPurpose: v })}
              options={ARTWORK_PURPOSE_OPTIONS}
            />
            <SelectField
              label="Concept Approach"
              value={ca.conceptApproach}
              onChange={(v) => updateCover({ conceptApproach: v })}
              options={COVER_CONCEPT_APPROACHES}
            />
          </div>

          {ca.artworkPurpose === 'other' && (
            <TextField
              label="Custom Artwork Purpose"
              value={ca.customPurpose}
              onChange={(v) => updateCover({ customPurpose: v })}
              placeholder="e.g. vinyl gatefold inner sleeve"
            />
          )}

          {/* Aspect Ratio visual selector */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--studio-muted)]">
              Frame Aspect Ratio & Format
            </label>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {COVER_ASPECT_RATIOS.map((ratio) => {
                const active = ca.aspectRatio === ratio.value;
                return (
                  <button
                    key={ratio.value}
                    type="button"
                    onClick={() => updateCover({ aspectRatio: ratio.value })}
                    className={`flex items-start gap-3 rounded-md border p-3 text-left transition-colors ${
                      active
                        ? 'border-[var(--studio-accent)] bg-[var(--studio-accent)]/12'
                        : 'border-[var(--studio-border)] bg-[var(--studio-surface-2)] hover:border-[var(--studio-accent)]/60'
                    }`}
                  >
                    <div
                      aria-hidden="true"
                      className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded border border-[var(--studio-border)] bg-[var(--studio-surface)]"
                    >
                      <div
                        className="border border-[var(--studio-accent)]/80 bg-[var(--studio-accent)]/20"
                        style={{
                          width: `${Math.round((ratio.w / Math.max(ratio.w, ratio.h)) * 24)}px`,
                          height: `${Math.round((ratio.h / Math.max(ratio.w, ratio.h)) * 24)}px`,
                        }}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[var(--studio-text)]">
                        {ratio.label}
                      </div>
                      <div className="mt-0.5 text-[11px] leading-snug text-[var(--studio-muted)]">
                        {ratio.useCase}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="text-xs text-[var(--studio-muted)]">
              Active proportion: <strong className="text-[var(--studio-text)]">{selectedRatio.label}</strong> — {selectedRatio.useCase}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {ca.aspectRatio === 'custom' && (
              <TextField
                label="Custom Aspect Ratio"
                value={ca.customAspectRatio}
                onChange={(v) => updateCover({ customAspectRatio: v })}
                placeholder="e.g. 4:3 or 10:16"
              />
            )}
            <TextField
              label="Optional Target Output Dimensions"
              value={ca.outputDimensions}
              onChange={(v) => updateCover({ outputDimensions: v })}
              placeholder="e.g. 3000×3000 px print/streaming master"
            />
          </div>

          <SelectField
            label="Cover Visual Style"
            value={ca.visualStyle}
            onChange={(v) => updateCover({ visualStyle: v })}
            options={COVER_VISUAL_STYLES}
          />

          {ca.visualStyle === 'custom' && (
            <TextField
              label="Custom Visual Style"
              value={ca.customVisualStyle}
              onChange={(v) => updateCover({ customVisualStyle: v })}
              placeholder="e.g. 1960s Blue Note two-tone duotone print"
            />
          )}

          <ProjectAttachmentsPanel
            characters={characters}
            references={references}
            characterAttachments={data.characterAttachments}
            referenceAttachments={data.referenceAttachments}
            onChangeCharacters={(next) =>
              onChange({ ...data, characterAttachments: next })
            }
            onChangeReferences={(next) =>
              onChange({ ...data, referenceAttachments: next })
            }
            onNavigateSection={onNavigateSection}
          />
        </div>
      )}

      {tab === 'metaphor' && (
        <div className="space-y-5">
          <SectionHeader
            title="Visual Metaphor Builder"
            description="Translate song themes or emotional ideas into deliberate visual symbols, contrast, and subtle discoveries."
            onReset={() =>
              updateCover({ metaphor: createDefaultCoverArtSettings().metaphor })
            }
          />

          <TextAreaField
            label="Central Metaphor"
            value={ca.metaphor.centralMetaphor}
            onChange={(v) => updateMetaphor({ centralMetaphor: v })}
            placeholder="e.g. a burning lighthouse submerged inside calm dark water representing unyielding hope inside grief"
            rows={2}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Main Symbolic Object"
              value={ca.metaphor.mainSymbolicObject}
              onChange={(v) => updateMetaphor({ mainSymbolicObject: v })}
              placeholder="e.g. weathered brass compass with frozen needle"
            />
            <TextField
              label="Emotional Message"
              value={ca.metaphor.emotionalMessage}
              onChange={(v) => updateMetaphor({ emotionalMessage: v })}
              placeholder="e.g. quiet defiance after survival"
            />
          </div>

          {/* Secondary symbols list */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--studio-muted)]">
              Secondary Symbols
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                aria-label="Add secondary symbol"
                value={ca.metaphor.newSymbolInput}
                onChange={(e) => updateMetaphor({ newSymbolInput: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSecondarySymbol();
                  }
                }}
                placeholder="e.g. dried magnolia petals, rusted train key..."
                className="min-w-0 flex-1 rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-3 py-2 text-sm text-[var(--studio-text)]"
              />
              <button
                type="button"
                onClick={addSecondarySymbol}
                className="inline-flex items-center gap-1 rounded-md bg-[var(--studio-accent)] px-3 py-2 text-xs font-semibold text-[var(--studio-accent-contrast)]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
              </button>
            </div>
            {ca.metaphor.secondarySymbols.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {ca.metaphor.secondarySymbols.map((sym) => (
                  <button
                    key={sym}
                    type="button"
                    onClick={() =>
                      updateMetaphor({
                        secondarySymbols: ca.metaphor.secondarySymbols.filter(
                          (s) => s !== sym
                        ),
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-2.5 py-1 text-xs text-[var(--studio-text)] hover:border-[var(--studio-danger)]"
                  >
                    <span>{sym}</span>
                    <X className="h-3 w-3 text-[var(--studio-muted)]" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Visual Contrast / Juxtaposition"
              value={ca.metaphor.visualContrast}
              onChange={(v) => updateMetaphor({ visualContrast: v })}
              placeholder="e.g. fragile porcelain beside rusted steel"
            />
            <TextField
              label="Environmental Symbolism"
              value={ca.metaphor.environmentalSymbolism}
              onChange={(v) => updateMetaphor({ environmentalSymbolism: v })}
              placeholder="e.g. endless empty salt flats stretching to horizon"
            />
          </div>

          {isModeAtLeast(complexityMode, 'advanced') && (
            <ExpandablePanel
              title="Layered Viewer Discovery"
              subtitle="What hooks listeners at a glance vs. what rewards vinyl-sized inspection"
              defaultOpen={complexityMode === 'expert'}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                  label="What Should Be Immediately Noticeable"
                  value={ca.metaphor.immediatelyNoticeable}
                  onChange={(v) => updateMetaphor({ immediatelyNoticeable: v })}
                  placeholder="e.g. stark crimson silhouette against bone white sky"
                />
                <TextField
                  label="What Should Be Discovered Upon Closer Inspection"
                  value={ca.metaphor.discoverLater}
                  onChange={(v) => updateMetaphor({ discoverLater: v })}
                  placeholder="e.g. faint handwritten sheet music etched in fog"
                />
                <TextField
                  label="Hidden Details"
                  value={ca.metaphor.hiddenDetails}
                  onChange={(v) => updateMetaphor({ hiddenDetails: v })}
                  placeholder="e.g. tiny reflection inside the watch face"
                />
                <TextField
                  label="Recurring Motifs"
                  value={ca.metaphor.recurringMotifs}
                  onChange={(v) => updateMetaphor({ recurringMotifs: v })}
                  placeholder="e.g. three-strand knot appearing across series"
                />
              </div>
            </ExpandablePanel>
          )}
        </div>
      )}

      {tab === 'hierarchy' && (
        <div className="space-y-5">
          <SectionHeader
            title="Composition, Thumbnail Readability & Hierarchy"
            description="Ensure the cover reads clearly at 64px streaming thumbnail scale while leaving safe space for text."
            onReset={() =>
              updateCover({ hierarchy: createDefaultCoverArtSettings().hierarchy })
            }
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Main Focal Point"
              value={ca.hierarchy.mainFocalPoint}
              onChange={(v) => updateHierarchy({ mainFocalPoint: v })}
              placeholder="e.g. centered lone figure holding lantern"
              guideId="thumbnail-readability"
              onOpenGuideSection={onOpenGuideSection}
            />
            <TextField
              label="Secondary Focal Point"
              value={ca.hierarchy.secondaryFocalPoint}
              onChange={(v) => updateHierarchy({ secondaryFocalPoint: v })}
              placeholder="e.g. subtle glow reflecting on wet cobblestones"
            />
            <TextField
              label="Subject Placement"
              value={ca.hierarchy.subjectPlacement}
              onChange={(v) => updateHierarchy({ subjectPlacement: v })}
              placeholder="e.g. lower center third"
            />
            <TextField
              label="Negative Space Allocation"
              value={ca.hierarchy.negativeSpaceAllocation}
              onChange={(v) => updateHierarchy({ negativeSpaceAllocation: v })}
              placeholder="e.g. upper 40% clean sky reserved for title"
              guideId="negative-space"
              onOpenGuideSection={onOpenGuideSection}
            />
            <TextField
              label="Thumbnail Readability Strategy"
              value={ca.hierarchy.thumbnailReadability}
              onChange={(v) => updateHierarchy({ thumbnailReadability: v })}
              placeholder="e.g. bold high-contrast silhouette recognizable at tiny scale"
              guideId="thumbnail-readability"
              onOpenGuideSection={onOpenGuideSection}
            />
            <TextField
              label="Safe Text Zones"
              value={ca.hierarchy.safeTextZones}
              onChange={(v) => updateHierarchy({ safeTextZones: v })}
              placeholder="e.g. 12% clean outer border free of clutter"
              guideId="safe-margins"
              onOpenGuideSection={onOpenGuideSection}
            />
          </div>

          {isModeAtLeast(complexityMode, 'advanced') && (
            <div className="grid gap-4 sm:grid-cols-3">
              <TextField
                label="Title Placement Zone"
                value={ca.hierarchy.titlePlacement}
                onChange={(v) => updateHierarchy({ titlePlacement: v })}
                placeholder="e.g. upper center"
              />
              <TextField
                label="Artist Name Placement"
                value={ca.hierarchy.artistNamePlacement}
                onChange={(v) => updateHierarchy({ artistNamePlacement: v })}
                placeholder="e.g. top edge"
              />
              <TextField
                label="Reading Order"
                value={ca.hierarchy.readingOrder}
                onChange={(v) => updateHierarchy({ readingOrder: v })}
                placeholder="e.g. subject -> title -> artist"
              />
            </div>
          )}

          <TextAreaField
            label="Visual Hierarchy Notes"
            value={ca.hierarchy.visualHierarchyNotes}
            onChange={(v) => updateHierarchy({ visualHierarchyNotes: v })}
            rows={2}
            placeholder="Edge bleed allowance, square crop protection for banners..."
          />
        </div>
      )}

      {tab === 'typography' && (
        <div className="space-y-5">
          <SectionHeader
            title="Typography & Exact Text Control"
            description="Plan lettering style and placement—or explicitly reserve clean empty space for your own layout software."
            onReset={() =>
              updateCover({ typography: createDefaultCoverArtSettings().typography })
            }
          />

          <ToggleControl
            label="Exact Text Rendering Required"
            description="When OFF (recommended for external graphic design), LIGHTBOX reserves clean uncluttered space for typography instead of risking misspelled or distorted AI text."
            checked={ca.typography.exactTextRenderingRequired}
            onChange={(checked) =>
              updateTypo({ exactTextRenderingRequired: checked })
            }
          />

          {ca.typography.exactTextRenderingRequired && (
            <div
              role="note"
              className="flex items-start gap-2.5 rounded-md border border-[var(--studio-warning)]/50 bg-[var(--studio-warning)]/10 p-3 text-xs text-[var(--studio-text)]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--studio-warning)]" />
              <div>
                <strong>Typography accuracy note:</strong> Many image-generation models occasionally misspell or distort rendered text. Keep rendered words brief and high-contrast, or leave this off to add clean type in your design tool.
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-3">
            <SelectField
              label="Typography Style"
              value={ca.typography.style}
              onChange={(v) => updateTypo({ style: v })}
              options={TYPOGRAPHY_STYLES}
            />
            <SelectField
              label="Text Placement"
              value={ca.typography.placement}
              onChange={(v) => updateTypo({ placement: v })}
              options={TYPOGRAPHY_PLACEMENTS}
            />
            <SelectField
              label="Text Treatment"
              value={ca.typography.treatment}
              onChange={(v) => updateTypo({ treatment: v })}
              options={TYPOGRAPHY_TREATMENTS}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Artist Name"
              value={ca.typography.artistName}
              onChange={(v) => updateTypo({ artistName: v })}
              placeholder="e.g. MIDNIGHT CHOIR"
            />
            <TextField
              label="Album / Release Title"
              value={ca.typography.releaseTitle}
              onChange={(v) => updateTypo({ releaseTitle: v })}
              placeholder="e.g. Glass Harbor"
            />
            <TextField
              label="Subtitle"
              value={ca.typography.subtitle}
              onChange={(v) => updateTypo({ subtitle: v })}
              placeholder="Optional subtitle"
            />
            <TextField
              label="Track Title / Volume / Additional"
              value={ca.typography.trackTitle}
              onChange={(v) => updateTypo({ trackTitle: v })}
              placeholder="e.g. Side A · Vol. II"
            />
          </div>

          <ToggleControl
            label="Include Parental Advisory / Explicit Label Note"
            checked={ca.typography.explicitLabel}
            onChange={(checked) => updateTypo({ explicitLabel: checked })}
          />
        </div>
      )}

      {tab === 'camera' && (
        <CameraPanel
          camera={data.camera}
          complexityMode={complexityMode}
          onChange={(camera) => onChange({ ...data, camera })}
          onReset={() => onChange({ ...data, camera: createDefaultCameraSettings() })}
          onOpenGuideSection={onOpenGuideSection}
          hideAspectRatio
        />
      )}

      {tab === 'lighting' && (
        <LightingPanel
          lighting={data.lighting}
          complexityMode={complexityMode}
          onChange={(lighting) => onChange({ ...data, lighting })}
          onReset={() =>
            onChange({ ...data, lighting: createDefaultLightingSettings() })
          }
          onOpenGuideSection={onOpenGuideSection}
        />
      )}

      {tab === 'art' && (
        <ArtDirectionPanel
          artDirection={data.artDirection}
          complexityMode={complexityMode}
          onChange={(artDirection) => onChange({ ...data, artDirection })}
          onReset={() =>
            onChange({ ...data, artDirection: createDefaultArtDirection() })
          }
          onOpenGuideSection={onOpenGuideSection}
        />
      )}
    </div>
  );
};
