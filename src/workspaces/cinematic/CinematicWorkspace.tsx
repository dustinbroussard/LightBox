import React, { useState } from 'react';
import {
  CINEMATIC_ATMOSPHERE_OPTIONS,
  CINEMATIC_SHOT_LANGUAGE_OPTIONS,
  CINEMATIC_STYLE_PRESETS,
  CINEMATIC_TIME_OPTIONS,
  CINEMATIC_WEATHER_OPTIONS,
  FILM_CHARACTERISTICS_OPTIONS,
  FOREGROUND_BLOCKING_ELEMENTS,
  LOCATION_CATEGORIES,
} from '../../data/catalogs';
import {
  createDefaultArtDirection,
  createDefaultCameraSettings,
  createDefaultCinematicSettings,
  createDefaultEditingSettings,
  createDefaultLightingSettings,
} from '../../data/defaults';
import { CLASSIC_LIGHTING_SETUPS } from '../../data/lightingCatalog';
import {
  ExpandablePanel,
  MultiSelectButtons,
  SectionHeader,
  SelectField,
  TextAreaField,
  TextField,
  isModeAtLeast,
} from '../../components/forms/StudioControls';
import { ArtDirectionPanel } from '../../features/art-direction/ArtDirectionPanel';
import { CameraPanel } from '../../features/camera/CameraPanel';
import { EditingPanel } from '../../features/editing/EditingPanel';
import { LightingPanel } from '../../features/lighting/LightingPanel';
import { ProjectAttachmentsPanel } from '../../features/projects/ProjectAttachmentsPanel';
import type {
  CharacterProfile,
  CinematicSceneSettings,
  ComplexityMode,
  ProjectDataSnapshot,
  ReferenceAsset,
} from '../../types/lightbox';

type CinematicTab =
  | 'concept'
  | 'location'
  | 'blocking'
  | 'style'
  | 'camera'
  | 'lighting'
  | 'art'
  | 'editing';

const CINEMATIC_TABS: { id: CinematicTab; label: string }[] = [
  { id: 'concept', label: 'Scene Concept' },
  { id: 'location', label: 'Location & Time' },
  { id: 'blocking', label: 'Spatial Blocking' },
  { id: 'style', label: 'Style & Film' },
  { id: 'camera', label: 'Camera' },
  { id: 'lighting', label: 'Lighting' },
  { id: 'art', label: 'Art Direction' },
  { id: 'editing', label: 'Editing' },
];

interface CinematicWorkspaceProps {
  data: ProjectDataSnapshot;
  complexityMode: ComplexityMode;
  characters: CharacterProfile[];
  references: ReferenceAsset[];
  onChange: (next: ProjectDataSnapshot) => void;
  onNavigateSection: (section: 'characters' | 'references') => void;
  onOpenGuideSection: (guideId: string) => void;
}

export const CinematicWorkspace: React.FC<CinematicWorkspaceProps> = ({
  data,
  complexityMode,
  characters,
  references,
  onChange,
  onNavigateSection,
  onOpenGuideSection,
}) => {
  const [tab, setTab] = useState<CinematicTab>('concept');
  const c = data.cinematic;

  const updateCinematic = (patch: Partial<CinematicSceneSettings>) =>
    onChange({ ...data, cinematic: { ...c, ...patch } });

  const updateBlocking = (patch: Partial<CinematicSceneSettings['blocking']>) =>
    updateCinematic({ blocking: { ...c.blocking, ...patch } });

  const applyStylePreset = (presetId: string) => {
    const preset = CINEMATIC_STYLE_PRESETS.find((p) => p.id === presetId);
    if (!preset) {
      updateCinematic({ stylePresetId: '' });
      return;
    }
    const lightPresetId = preset.lightingPatch?.presetId;
    const classicLight = lightPresetId
      ? CLASSIC_LIGHTING_SETUPS.find((s) => s.id === lightPresetId)
      : undefined;

    onChange({
      ...data,
      cinematic: {
        ...c,
        stylePresetId: preset.id,
        ...preset.cinematicPatch,
      },
      camera: preset.cameraPatch
        ? { ...data.camera, ...preset.cameraPatch }
        : data.camera,
      lighting: classicLight
        ? {
            ...data.lighting,
            presetId: classicLight.id,
            ...classicLight.patch,
            ...(preset.lightingPatch ?? {}),
          }
        : preset.lightingPatch
          ? { ...data.lighting, ...preset.lightingPatch }
          : data.lighting,
      artDirection: preset.artPatch
        ? { ...data.artDirection, ...preset.artPatch }
        : data.artDirection,
    });
  };

  const selectedLocCategory = LOCATION_CATEGORIES.find(
    (loc) => loc.value === c.locationCategory
  );

  return (
    <div className="space-y-6">
      <div
        role="tablist"
        aria-label="Cinematic studio sections"
        className="flex flex-wrap gap-1.5 border-b border-[var(--studio-border)] pb-3"
      >
        {CINEMATIC_TABS.map((t) => {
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

      {tab === 'concept' && (
        <div className="space-y-5">
          <SectionHeader
            title="Scene Concept & Narrative Moment"
            description="Describe the dramatic action, characters in frame, key props, and emotional tension."
            onReset={() =>
              onChange({ ...data, cinematic: createDefaultCinematicSettings() })
            }
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Scene Title"
              value={c.sceneTitle}
              onChange={(v) => updateCinematic({ sceneTitle: v })}
              placeholder="e.g. Midnight Crossroads Arrival"
            />
            <SelectField
              label="Cinematic Shot Language"
              value={c.cinematicShotLanguage}
              onChange={(v) => updateCinematic({ cinematicShotLanguage: v })}
              options={CINEMATIC_SHOT_LANGUAGE_OPTIONS}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Primary Subject"
              value={c.primarySubject}
              onChange={(v) => updateCinematic({ primarySubject: v })}
              placeholder="e.g. a lone weary detective in a soaked trench coat"
            />
            <TextField
              label="Secondary Subjects"
              value={c.secondarySubjects}
              onChange={(v) => updateCinematic({ secondarySubjects: v })}
              placeholder="e.g. a silent cab driver idling beside the curb"
            />
          </div>

          <TextAreaField
            label="What Is Happening in This Moment"
            value={c.whatIsHappening}
            onChange={(v) => updateCinematic({ whatIsHappening: v })}
            placeholder="Describe the decisive physical action and visual tension unfolding right now..."
            rows={3}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Main Action"
              value={c.mainAction}
              onChange={(v) => updateCinematic({ mainAction: v })}
              placeholder="e.g. pausing under a flickering marquee to light a match"
            />
            <TextField
              label="Important Objects / Props"
              value={c.importantObjects}
              onChange={(v) => updateCinematic({ importantObjects: v })}
              placeholder="e.g. battered leather briefcase, brass lighter"
            />
          </div>

          {isModeAtLeast(complexityMode, 'advanced') && (
            <ExpandablePanel
              title="Narrative Arc & Symbolism"
              subtitle="What happened just before, what is about to happen, and viewer emotion"
              defaultOpen={complexityMode === 'expert'}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                  label="What Happened Just Before"
                  value={c.happenedBefore}
                  onChange={(v) => updateCinematic({ happenedBefore: v })}
                  placeholder="e.g. a tense whispered phone call"
                />
                <TextField
                  label="What Is About to Happen"
                  value={c.aboutToHappen}
                  onChange={(v) => updateCinematic({ aboutToHappen: v })}
                  placeholder="e.g. an unexpected confrontation inside the diner"
                />
                <TextField
                  label="Intended Emotion for the Viewer"
                  value={c.viewerEmotion}
                  onChange={(v) => updateCinematic({ viewerEmotion: v })}
                  placeholder="e.g. quiet dread mixed with curiosity"
                />
                <TextField
                  label="Visual Symbolism"
                  value={c.visualSymbolism}
                  onChange={(v) => updateCinematic({ visualSymbolism: v })}
                  placeholder="e.g. cracked neon sign reflecting split loyalties"
                />
              </div>
              <TextAreaField
                label="Additional Scene Notes"
                value={c.sceneNotes}
                onChange={(v) => updateCinematic({ sceneNotes: v })}
                rows={2}
              />
            </ExpandablePanel>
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

      {tab === 'location' && (
        <div className="space-y-5">
          <SectionHeader
            title="Location, Time & Weather"
            description="Ground the scene in an authentic physical place, hour of day, and atmospheric weather."
            onReset={() =>
              updateCinematic({
                locationCategory: '',
                locationExample: '',
                customLocation: '',
                timeOfDay: '',
                weather: '',
                customWeather: '',
                seasonAndConditions: '',
                environmentalDetails: '',
              })
            }
          />

          <SelectField
            label="Location Category (18 Environments)"
            value={c.locationCategory}
            onChange={(v) =>
              updateCinematic({ locationCategory: v, locationExample: '' })
            }
            options={LOCATION_CATEGORIES.map((l) => ({
              value: l.value,
              label: l.label,
            }))}
          />

          {selectedLocCategory && (
            <div className="space-y-1.5">
              <div className="text-xs font-semibold uppercase tracking-wide text-[var(--studio-muted)]">
                Location Examples for {selectedLocCategory.label}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedLocCategory.examples.map((ex) => {
                  const active = c.locationExample === ex;
                  return (
                    <button
                      key={ex}
                      type="button"
                      onClick={() => updateCinematic({ locationExample: ex })}
                      className={`rounded-md border px-2.5 py-1.5 text-xs transition-colors ${
                        active
                          ? 'border-[var(--studio-accent)] bg-[var(--studio-accent)]/15 text-[var(--studio-accent)]'
                          : 'border-[var(--studio-border)] bg-[var(--studio-surface-2)] text-[var(--studio-muted)] hover:text-[var(--studio-text)]'
                      }`}
                    >
                      {ex}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <TextField
            label="Custom Location Description"
            value={c.customLocation}
            onChange={(v) => updateCinematic({ customLocation: v })}
            placeholder="Describe exact architecture, signage, ground materials, or landscape..."
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField
              label="Time of Day"
              value={c.timeOfDay}
              onChange={(v) => updateCinematic({ timeOfDay: v })}
              options={CINEMATIC_TIME_OPTIONS}
            />
            <SelectField
              label="Weather Conditions"
              value={c.weather}
              onChange={(v) => updateCinematic({ weather: v })}
              options={CINEMATIC_WEATHER_OPTIONS}
            />
          </div>

          {c.weather === 'custom' && (
            <TextField
              label="Custom Weather"
              value={c.customWeather}
              onChange={(v) => updateCinematic({ customWeather: v })}
              placeholder="e.g. humid heat shimmer after summer storm"
            />
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Season & Conditions"
              value={c.seasonAndConditions}
              onChange={(v) => updateCinematic({ seasonAndConditions: v })}
              placeholder="e.g. late autumn with wet fallen leaves"
            />
            <TextField
              label="Environmental Details"
              value={c.environmentalDetails}
              onChange={(v) => updateCinematic({ environmentalDetails: v })}
              placeholder="e.g. steam rising from street grates, puddles"
            />
          </div>
        </div>
      )}

      {tab === 'blocking' && (
        <div className="space-y-5">
          <SectionHeader
            title="Spatial Blocking & Multi-Subject Placement"
            description="Organize Foreground, Midground, and Background planes plus how characters relate within the frame."
            onReset={() =>
              updateCinematic({
                blocking: createDefaultCinematicSettings().blocking,
              })
            }
          />

          <div className="rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface)] p-4 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wide text-[var(--studio-accent)]">
              1. Foreground Plane
            </div>
            <MultiSelectButtons
              label="Foreground Framing Elements"
              selected={c.blocking.foregroundElements}
              onChange={(vals) => updateBlocking({ foregroundElements: vals })}
              options={FOREGROUND_BLOCKING_ELEMENTS}
              guideId="foreground-midground-background"
              onOpenGuideSection={onOpenGuideSection}
            />
            <TextField
              label="Foreground Details"
              value={c.blocking.foregroundNotes}
              onChange={(v) => updateBlocking({ foregroundNotes: v })}
              placeholder="e.g. soft out-of-focus steel railing and raindrops on glass"
            />
          </div>

          <div className="rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface)] p-4 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wide text-[var(--studio-accent)]">
              2. Midground Plane (Main Action)
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField
                label="Primary Subject Placement"
                value={c.blocking.midgroundPrimary}
                onChange={(v) => updateBlocking({ midgroundPrimary: v })}
                placeholder="e.g. protagonist standing right-of-center"
              />
              <TextField
                label="Secondary Subjects"
                value={c.blocking.midgroundSecondary}
                onChange={(v) => updateBlocking({ midgroundSecondary: v })}
                placeholder="e.g. figure watching from shadowed doorway"
              />
              <TextField
                label="Midground Action"
                value={c.blocking.midgroundAction}
                onChange={(v) => updateBlocking({ midgroundAction: v })}
                placeholder="e.g. glancing back over shoulder"
              />
              <TextField
                label="Key Midground Objects"
                value={c.blocking.midgroundObjects}
                onChange={(v) => updateBlocking({ midgroundObjects: v })}
                placeholder="e.g. vintage coupe parked near wet curb"
              />
            </div>
          </div>

          <div className="rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface)] p-4 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wide text-[var(--studio-accent)]">
              3. Background Plane
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField
                label="Background Architecture"
                value={c.blocking.backgroundArchitecture}
                onChange={(v) => updateBlocking({ backgroundArchitecture: v })}
                placeholder="e.g. brick warehouses and elevated train viaduct"
              />
              <TextField
                label="Background Landscape / Sky"
                value={c.blocking.backgroundLandscape}
                onChange={(v) => updateBlocking({ backgroundLandscape: v })}
                placeholder="e.g. low mist over distant ridges"
              />
              <TextField
                label="Background Lighting Elements"
                value={c.blocking.backgroundLighting}
                onChange={(v) => updateBlocking({ backgroundLighting: v })}
                placeholder="e.g. warm amber sodium streetlights"
              />
              <TextField
                label="Distant Figures / Depth Details"
                value={c.blocking.distantFigures}
                onChange={(v) => updateBlocking({ distantFigures: v })}
                placeholder="e.g. two small umbrella silhouettes far down the block"
              />
            </div>
          </div>

          <ExpandablePanel
            title="Multi-Character Spatial Relationships"
            subtitle="Subject count, frame position, relative scale, gaze direction, and camera relation"
            defaultOpen={isModeAtLeast(complexityMode, 'advanced')}
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField
                label="Number of Characters / Subjects"
                value={c.blocking.characterCount}
                onChange={(v) => updateBlocking({ characterCount: v })}
                placeholder="e.g. two characters"
              />
              <TextField
                label="Position Within Frame"
                value={c.blocking.framePosition}
                onChange={(v) => updateBlocking({ framePosition: v })}
                placeholder="e.g. left third facing right negative space"
              />
              <TextField
                label="Distance Between Subjects"
                value={c.blocking.distanceBetweenSubjects}
                onChange={(v) => updateBlocking({ distanceBetweenSubjects: v })}
                placeholder="e.g. separated across a wide table"
              />
              <TextField
                label="Relative Scale"
                value={c.blocking.relativeScale}
                onChange={(v) => updateBlocking({ relativeScale: v })}
                placeholder="e.g. foreground silhouette larger than distant figure"
              />
              <TextField
                label="Body Orientation"
                value={c.blocking.bodyOrientation}
                onChange={(v) => updateBlocking({ bodyOrientation: v })}
                placeholder="e.g. turned three-quarters away from camera"
              />
              <TextField
                label="Gaze Direction"
                value={c.blocking.gazeDirection}
                onChange={(v) => updateBlocking({ gazeDirection: v })}
                placeholder="e.g. looking off-frame left toward unseen headlights"
              />
              <TextField
                label="Interaction Between Subjects"
                value={c.blocking.subjectInteraction}
                onChange={(v) => updateBlocking({ subjectInteraction: v })}
                placeholder="e.g. exchanging a folded note without eye contact"
              />
              <TextField
                label="Subject-to-Camera Relationship"
                value={c.blocking.subjectToCameraRelation}
                onChange={(v) => updateBlocking({ subjectToCameraRelation: v })}
                placeholder="e.g. camera observing candidly from across the street"
              />
            </div>
            <TextAreaField
              label="Manual Blocking Notes"
              value={c.blocking.manualBlockingNotes}
              onChange={(v) => updateBlocking({ manualBlockingNotes: v })}
              rows={2}
            />
          </ExpandablePanel>
        </div>
      )}

      {tab === 'style' && (
        <div className="space-y-5">
          <SectionHeader
            title="Cinematic Visual Styles & Film Craft"
            description="Apply a cohesive film genre baseline, atmospheric visual cues, and lens/film stock behavior."
            onReset={() =>
              updateCinematic({
                stylePresetId: '',
                atmosphereDescriptors: [],
                filmCharacteristics: [],
              })
            }
          />

          <div className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wide text-[var(--studio-muted)]">
              21 Cinematic Style Presets
            </div>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {CINEMATIC_STYLE_PRESETS.map((preset) => {
                const active = c.stylePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyStylePreset(preset.id)}
                    className={`rounded-md border p-3 text-left transition-colors ${
                      active
                        ? 'border-[var(--studio-accent)] bg-[var(--studio-accent)]/12'
                        : 'border-[var(--studio-border)] bg-[var(--studio-surface-2)] hover:border-[var(--studio-accent)]/60'
                    }`}
                  >
                    <div className="text-xs font-semibold text-[var(--studio-text)]">
                      {preset.name}
                    </div>
                    <div className="mt-0.5 text-[11px] leading-snug text-[var(--studio-muted)]">
                      {preset.description}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <MultiSelectButtons
            label="Cinematic Atmosphere Descriptors"
            selected={c.atmosphereDescriptors}
            onChange={(vals) => updateCinematic({ atmosphereDescriptors: vals })}
            options={CINEMATIC_ATMOSPHERE_OPTIONS}
          />

          <MultiSelectButtons
            label="Film Characteristics"
            selected={c.filmCharacteristics}
            onChange={(vals) => updateCinematic({ filmCharacteristics: vals })}
            options={FILM_CHARACTERISTICS_OPTIONS}
            guideId="halation"
            onOpenGuideSection={onOpenGuideSection}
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

      {tab === 'editing' && (
        <EditingPanel
          editing={data.editing}
          onChange={(editing) => onChange({ ...data, editing })}
          onReset={() =>
            onChange({ ...data, editing: createDefaultEditingSettings() })
          }
        />
      )}
    </div>
  );
};
