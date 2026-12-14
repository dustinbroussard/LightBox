import React, { useState } from 'react';
import {
  EXPRESSION_OPTIONS,
  PORTRAIT_POSE_OPTIONS,
  PORTRAIT_POSTURE_OPTIONS,
  PORTRAIT_STYLE_OPTIONS,
  WARDROBE_STYLE_OPTIONS,
} from '../../data/catalogs';
import {
  createDefaultArtDirection,
  createDefaultCameraSettings,
  createDefaultEditingSettings,
  createDefaultLightingSettings,
  createDefaultPortraitSettings,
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
import { EditingPanel } from '../../features/editing/EditingPanel';
import { LightingPanel } from '../../features/lighting/LightingPanel';
import { ProjectAttachmentsPanel } from '../../features/projects/ProjectAttachmentsPanel';
import type {
  CharacterProfile,
  ComplexityMode,
  PortraitSettings,
  ProjectDataSnapshot,
  ReferenceAsset,
} from '../../types/lightbox';

type PortraitTab =
  | 'identity'
  | 'wardrobe'
  | 'pose'
  | 'camera'
  | 'lighting'
  | 'art'
  | 'editing';

const PORTRAIT_TABS: { id: PortraitTab; label: string }[] = [
  { id: 'identity', label: 'Identity & Characters' },
  { id: 'wardrobe', label: 'Wardrobe' },
  { id: 'pose', label: 'Pose & Expression' },
  { id: 'camera', label: 'Camera' },
  { id: 'lighting', label: 'Lighting' },
  { id: 'art', label: 'Art Direction' },
  { id: 'editing', label: 'Editing' },
];

const PORTRAIT_PRESERVE_KEYS: {
  key: keyof PortraitSettings['preserveControls'];
  label: string;
}[] = [
  { key: 'face', label: 'Face likeness' },
  { key: 'complexion', label: 'Complexion & undertones' },
  { key: 'hair', label: 'Hair details' },
  { key: 'eyes', label: 'Eye color' },
  { key: 'tattoos', label: 'Tattoos & placement' },
  { key: 'bodyProportions', label: 'Body proportions' },
  { key: 'distinctiveMarks', label: 'Scars & distinctive marks' },
  { key: 'accessories', label: 'Existing accessories' },
  { key: 'clothing', label: 'Clothing' },
  { key: 'background', label: 'Background' },
];

interface PortraitWorkspaceProps {
  data: ProjectDataSnapshot;
  complexityMode: ComplexityMode;
  characters: CharacterProfile[];
  references: ReferenceAsset[];
  onChange: (next: ProjectDataSnapshot) => void;
  onNavigateSection: (section: 'characters' | 'references') => void;
  onOpenGuideSection: (guideId: string) => void;
}

export const PortraitWorkspace: React.FC<PortraitWorkspaceProps> = ({
  data,
  complexityMode,
  characters,
  references,
  onChange,
  onNavigateSection,
  onOpenGuideSection,
}) => {
  const [tab, setTab] = useState<PortraitTab>('identity');
  const p = data.portrait;

  const updatePortrait = (patch: Partial<PortraitSettings>) =>
    onChange({ ...data, portrait: { ...p, ...patch } });

  return (
    <div className="space-y-6">
      {/* Section Tabs */}
      <div
        role="tablist"
        aria-label="Portrait studio sections"
        className="flex flex-wrap gap-1.5 border-b border-[var(--studio-border)] pb-3"
      >
        {PORTRAIT_TABS.map((t) => {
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

      {tab === 'identity' && (
        <div className="space-y-5">
          <SectionHeader
            title="Portrait Subject & Identity"
            description="Describe the person, attach saved characters, and configure identity continuity locks."
            onReset={() =>
              onChange({ ...data, portrait: createDefaultPortraitSettings() })
            }
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Subject Name / Role"
              value={p.subjectName}
              onChange={(v) => updatePortrait({ subjectName: v })}
              placeholder="e.g. Elena Vance or jazz trumpet player"
            />
            <SelectField
              label="Portrait Style"
              value={p.portraitStyle}
              onChange={(v) => updatePortrait({ portraitStyle: v })}
              options={PORTRAIT_STYLE_OPTIONS}
            />
          </div>

          <TextAreaField
            label="Subject Description"
            value={p.subjectDescription}
            onChange={(v) => updatePortrait({ subjectDescription: v })}
            placeholder="General appearance, age, presence, and styling context..."
            rows={2}
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <TextField
              label="Age Range"
              value={p.ageRange}
              onChange={(v) => updatePortrait({ ageRange: v })}
              placeholder="e.g. late 20s"
            />
            <TextField
              label="Eye Color"
              value={p.eyeColor}
              onChange={(v) => updatePortrait({ eyeColor: v })}
              placeholder="e.g. warm hazel"
            />
            <TextField
              label="Skin Tone & Undertones"
              value={p.skinToneAndUndertones}
              onChange={(v) => updatePortrait({ skinToneAndUndertones: v })}
              placeholder="e.g. olive skin with warm golden undertones"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <TextField
              label="Hair Color"
              value={p.hairColor}
              onChange={(v) => updatePortrait({ hairColor: v })}
              placeholder="e.g. deep espresso brown"
            />
            <TextField
              label="Hair Texture"
              value={p.hairTexture}
              onChange={(v) => updatePortrait({ hairTexture: v })}
              placeholder="e.g. natural loose waves"
            />
            <TextField
              label="Hair Length / Cut"
              value={p.hairLength}
              onChange={(v) => updatePortrait({ hairLength: v })}
              placeholder="e.g. shoulder-length layered"
            />
          </div>

          {isModeAtLeast(complexityMode, 'advanced') && (
            <ExpandablePanel
              title="Detailed Facial Traits, Tattoos & Distinctive Features"
              defaultOpen={complexityMode === 'expert'}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                  label="Facial Characteristics"
                  value={p.facialCharacteristics}
                  onChange={(v) => updatePortrait({ facialCharacteristics: v })}
                  placeholder="e.g. defined cheekbones, gentle freckles across nose"
                />
                <TextField
                  label="Distinctive Features"
                  value={p.distinctiveFeatures}
                  onChange={(v) => updatePortrait({ distinctiveFeatures: v })}
                  placeholder="e.g. silver wire-rimmed glasses, cleft chin"
                />
                <TextField
                  label="Tattoos"
                  value={p.tattoos}
                  onChange={(v) => updatePortrait({ tattoos: v })}
                  placeholder="e.g. botanical fine-line tattoo on left forearm"
                />
                <TextField
                  label="Scars or Birthmarks"
                  value={p.scarsOrMarks}
                  onChange={(v) => updatePortrait({ scarsOrMarks: v })}
                  placeholder="e.g. faint scar near right eyebrow"
                />
              </div>
              <TextField
                label="Additional Identity Notes"
                value={p.otherIdentityDetails}
                onChange={(v) => updatePortrait({ otherIdentityDetails: v })}
                placeholder="Any specific details that anchor likeness..."
              />
            </ExpandablePanel>
          )}

          {/* Identity Preservation Locks */}
          <div className="space-y-3 rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface)] p-4">
            <ToggleControl
              label="Preserve Subject Identity (Continuity Lock)"
              description="Instructs external image tools to hold specific likeness traits constant when changing scenes, poses, or outfits."
              checked={p.preserveIdentity}
              onChange={(checked) => updatePortrait({ preserveIdentity: checked })}
            />
            {p.preserveIdentity && (
              <div className="grid gap-2 sm:grid-cols-2 pt-1">
                {PORTRAIT_PRESERVE_KEYS.map((item) => (
                  <label
                    key={item.key}
                    className="flex cursor-pointer items-center gap-2 rounded border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-3 py-2 text-xs text-[var(--studio-text)]"
                  >
                    <input
                      type="checkbox"
                      checked={p.preserveControls[item.key]}
                      onChange={() =>
                        updatePortrait({
                          preserveControls: {
                            ...p.preserveControls,
                            [item.key]: !p.preserveControls[item.key],
                          },
                        })
                      }
                      className="h-3.5 w-3.5 accent-[var(--studio-accent)]"
                    />
                    <span>{item.label}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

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

      {tab === 'wardrobe' && (
        <div className="space-y-5">
          <SectionHeader
            title="Wardrobe & Styling"
            description="Specify outfit genre, individual garments, fabrics, fit, and accessories."
            onReset={() =>
              updatePortrait({
                wardrobeStyle: '',
                customWardrobeStyle: '',
                garments: createDefaultPortraitSettings().garments,
                outfitReferenceNotes: '',
              })
            }
          />

          <SelectField
            label="Wardrobe Style"
            value={p.wardrobeStyle}
            onChange={(v) => updatePortrait({ wardrobeStyle: v })}
            options={WARDROBE_STYLE_OPTIONS}
          />

          {p.wardrobeStyle === 'custom' && (
            <TextField
              label="Custom Wardrobe Style"
              value={p.customWardrobeStyle}
              onChange={(v) => updatePortrait({ customWardrobeStyle: v })}
              placeholder="e.g. 1960s Tokyo jazz lounge tailoring"
            />
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Top"
              value={p.garments.top}
              onChange={(v) =>
                updatePortrait({ garments: { ...p.garments, top: v } })
              }
              placeholder="e.g. heavyweight cream ribbed turtleneck"
            />
            <TextField
              label="Jacket / Coat"
              value={p.garments.jacketOrCoat}
              onChange={(v) =>
                updatePortrait({ garments: { ...p.garments, jacketOrCoat: v } })
              }
              placeholder="e.g. structured charcoal wool trench coat"
            />
            <TextField
              label="Bottom"
              value={p.garments.bottom}
              onChange={(v) =>
                updatePortrait({ garments: { ...p.garments, bottom: v } })
              }
              placeholder="e.g. high-waisted pleated trousers"
            />
            <TextField
              label="Dress / Gown"
              value={p.garments.dressOrGown}
              onChange={(v) =>
                updatePortrait({ garments: { ...p.garments, dressOrGown: v } })
              }
              placeholder="e.g. draped emerald silk slip dress"
            />
            <TextField
              label="Footwear"
              value={p.garments.footwear}
              onChange={(v) =>
                updatePortrait({ garments: { ...p.garments, footwear: v } })
              }
              placeholder="e.g. scuffed leather Chelsea boots"
            />
            <TextField
              label="Accessories"
              value={p.garments.accessories}
              onChange={(v) =>
                updatePortrait({ garments: { ...p.garments, accessories: v } })
              }
              placeholder="e.g. vintage brushed brass watch, slim rings"
            />
          </div>

          <ExpandablePanel
            title="Fabric, Texture, Fit & Pattern Details"
            defaultOpen={isModeAtLeast(complexityMode, 'advanced')}
          >
            <div className="grid gap-4 sm:grid-cols-3">
              <TextField
                label="Fabric"
                value={p.garments.fabric}
                onChange={(v) =>
                  updatePortrait({ garments: { ...p.garments, fabric: v } })
                }
                placeholder="e.g. raw linen, velvet, waxed cotton"
              />
              <TextField
                label="Texture"
                value={p.garments.texture}
                onChange={(v) =>
                  updatePortrait({ garments: { ...p.garments, texture: v } })
                }
                placeholder="e.g. coarse weave, distressed matte"
              />
              <TextField
                label="Fit"
                value={p.garments.fit}
                onChange={(v) =>
                  updatePortrait({ garments: { ...p.garments, fit: v } })
                }
                placeholder="e.g. tailored, oversized, draped"
              />
              <TextField
                label="Color"
                value={p.garments.color}
                onChange={(v) =>
                  updatePortrait({ garments: { ...p.garments, color: v } })
                }
                placeholder="e.g. deep burgundy and charcoal"
              />
              <TextField
                label="Pattern"
                value={p.garments.pattern}
                onChange={(v) =>
                  updatePortrait({ garments: { ...p.garments, pattern: v } })
                }
                placeholder="e.g. subtle herringbone"
              />
            </div>
            <TextAreaField
              label="Outfit Notes"
              value={p.outfitReferenceNotes}
              onChange={(v) => updatePortrait({ outfitReferenceNotes: v })}
              rows={2}
              placeholder="Collar styling, sleeve roll, layering details..."
            />
          </ExpandablePanel>
        </div>
      )}

      {tab === 'pose' && (
        <div className="space-y-5">
          <SectionHeader
            title="Pose, Posture & Expression"
            description="Shape body energy, head orientation, hand placement, and facial emotion."
            onReset={() =>
              updatePortrait({
                pose: '',
                posture: '',
                customPoseDescription: '',
                expression: '',
                customExpression: '',
              })
            }
          />
          <div className="grid gap-4 sm:grid-cols-3">
            <SelectField
              label="Pose"
              value={p.pose}
              onChange={(v) => updatePortrait({ pose: v })}
              options={PORTRAIT_POSE_OPTIONS}
            />
            <SelectField
              label="Posture"
              value={p.posture}
              onChange={(v) => updatePortrait({ posture: v })}
              options={PORTRAIT_POSTURE_OPTIONS}
            />
            <SelectField
              label="Expression"
              value={p.expression}
              onChange={(v) => updatePortrait({ expression: v })}
              options={EXPRESSION_OPTIONS}
            />
          </div>
          {(p.pose === 'custom' || complexityMode === 'expert') && (
            <TextField
              label="Custom Pose Description"
              value={p.customPoseDescription}
              onChange={(v) => updatePortrait({ customPoseDescription: v })}
              placeholder="e.g. leaning slightly forward resting chin lightly on left hand"
            />
          )}
          {(p.expression === 'custom' || complexityMode === 'expert') && (
            <TextField
              label="Custom Expression Description"
              value={p.customExpression}
              onChange={(v) => updatePortrait({ customExpression: v })}
              placeholder="e.g. quiet wry amusement in the eyes"
            />
          )}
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
