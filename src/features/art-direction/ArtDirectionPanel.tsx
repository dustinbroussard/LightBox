import React from 'react';
import {
  MOOD_OPTIONS,
  PALETTE_PRESETS,
  TEXTURE_FINISH_OPTIONS,
  VISUAL_MEDIUM_OPTIONS,
} from '../../data/catalogs';
import {
  ColorPickerField,
  ExpandablePanel,
  MultiSelectButtons,
  SectionHeader,
  SelectField,
  TextAreaField,
  TextField,
  isModeAtLeast,
} from '../../components/forms/StudioControls';
import type { ArtDirectionSettings, ComplexityMode } from '../../types/lightbox';

interface ArtDirectionPanelProps {
  artDirection: ArtDirectionSettings;
  complexityMode: ComplexityMode;
  onChange: (next: ArtDirectionSettings) => void;
  onReset: () => void;
  onOpenGuideSection?: (guideId: string) => void;
}

export const ArtDirectionPanel: React.FC<ArtDirectionPanelProps> = ({
  artDirection,
  complexityMode,
  onChange,
  onReset,
  onOpenGuideSection,
}) => {
  const update = (patch: Partial<ArtDirectionSettings>) =>
    onChange({ ...artDirection, ...patch });

  return (
    <section className="space-y-5">
      <SectionHeader
        title="Art Direction & Color"
        description="Define emotional atmosphere, color palette relationships, rendering medium, and tactile surface finish."
        onReset={onReset}
      />

      <MultiSelectButtons
        label="Emotional Mood & Tone"
        selected={artDirection.moods}
        onChange={(vals) => update({ moods: vals })}
        options={MOOD_OPTIONS}
      />

      {artDirection.moods.includes('other') && (
        <TextField
          label="Custom Mood"
          value={artDirection.customMood}
          onChange={(v) => update({ customMood: v })}
          placeholder="e.g. quiet reverence"
        />
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="Color Palette Preset"
          value={artDirection.palettePreset}
          onChange={(v) => update({ palettePreset: v })}
          options={PALETTE_PRESETS}
          guideId="color-grading"
          onOpenGuideSection={onOpenGuideSection}
        />
        <SelectField
          label="Visual Medium & Rendering"
          value={artDirection.visualMedium}
          onChange={(v) => update({ visualMedium: v })}
          options={VISUAL_MEDIUM_OPTIONS}
        />
      </div>

      {artDirection.visualMedium === 'custom' && (
        <TextField
          label="Custom Visual Medium"
          value={artDirection.customMedium}
          onChange={(v) => update({ customMedium: v })}
          placeholder="e.g. silver gelatin darkroom contact print"
        />
      )}

      <MultiSelectButtons
        label="Texture & Surface Finish"
        selected={artDirection.textures}
        onChange={(vals) => update({ textures: vals })}
        options={TEXTURE_FINISH_OPTIONS}
      />

      <ExpandablePanel
        title="Custom Palette Swatches & Tonal Balance"
        subtitle="Pick dominant, secondary, accent, and background colors plus contrast"
        defaultOpen={
          isModeAtLeast(complexityMode, 'advanced') ||
          artDirection.palettePreset === 'custom'
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <ColorPickerField
            label="Dominant Color"
            value={artDirection.dominantColor}
            onChange={(v) => update({ dominantColor: v })}
          />
          <ColorPickerField
            label="Secondary Color"
            value={artDirection.secondaryColor}
            onChange={(v) => update({ secondaryColor: v })}
          />
          <ColorPickerField
            label="Accent Color"
            value={artDirection.accentColor}
            onChange={(v) => update({ accentColor: v })}
          />
          <ColorPickerField
            label="Background Color"
            value={artDirection.backgroundColor}
            onChange={(v) => update({ backgroundColor: v })}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            label="Warm / Cool Balance"
            value={artDirection.warmCoolBalance}
            onChange={(v) => update({ warmCoolBalance: v })}
            options={[
              { value: 'warm bias', label: 'Warm bias' },
              { value: 'balanced neutral', label: 'Balanced neutral' },
              { value: 'cool bias', label: 'Cool bias' },
              { value: 'split warm highlights and cool shadows', label: 'Split warm highlights & cool shadows' },
            ]}
          />
          <SelectField
            label="Saturation"
            value={artDirection.saturation}
            onChange={(v) => update({ saturation: v })}
            options={[
              { value: 'muted saturation', label: 'Muted' },
              { value: 'natural saturation', label: 'Natural' },
              { value: 'rich saturation', label: 'Rich' },
              { value: 'vibrant', label: 'Vibrant' },
            ]}
          />
          <SelectField
            label="Tonal Contrast"
            value={artDirection.contrast}
            onChange={(v) => update({ contrast: v })}
            options={[
              { value: 'low contrast', label: 'Low contrast / airy' },
              { value: 'balanced contrast', label: 'Balanced contrast' },
              { value: 'high contrast', label: 'High contrast' },
              { value: 'punchy S-curve contrast', label: 'Punchy film S-curve' },
            ]}
          />
          <SelectField
            label="Monochrome Treatment"
            value={artDirection.monochromeTreatment}
            onChange={(v) => update({ monochromeTreatment: v })}
            options={[
              { value: 'rich black-and-white', label: 'Rich black-and-white' },
              { value: 'high-contrast silver gelatin', label: 'High-contrast silver gelatin' },
              { value: 'soft sepia monochrome', label: 'Soft sepia monochrome' },
              { value: 'cyanotype blue monochrome', label: 'Cyanotype blue' },
            ]}
          />
        </div>
      </ExpandablePanel>

      <TextAreaField
        label="Visual Style Description (Plain Language)"
        value={artDirection.visualReferencesDescription}
        onChange={(v) => update({ visualReferencesDescription: v })}
        rows={2}
        placeholder="Describe aesthetic influences in plain language (e.g. quiet tactile warmth, matte architectural minimalism, weathered paper textures)..."
      />
    </section>
  );
};
