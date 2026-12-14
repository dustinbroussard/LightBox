import React from 'react';
import {
  ATMOSPHERIC_EFFECT_OPTIONS,
  CLASSIC_LIGHTING_SETUPS,
  COLOR_TEMP_OPTIONS,
  LIGHTING_DIRECTION_OPTIONS,
  LIGHTING_MODIFIER_OPTIONS,
  LIGHTING_QUALITY_OPTIONS,
  LIGHTING_RATIO_OPTIONS,
  PRACTICAL_LIGHT_OPTIONS,
  SHADOW_DENSITY_OPTIONS,
} from '../../data/lightingCatalog';
import {
  ExpandablePanel,
  MultiSelectButtons,
  SectionHeader,
  SelectField,
  SliderControl,
  TextAreaField,
  TextField,
  ToggleControl,
  filterByComplexity,
  isModeAtLeast,
} from '../../components/forms/StudioControls';
import type { ComplexityMode, LightingSettings } from '../../types/lightbox';

interface LightingPanelProps {
  lighting: LightingSettings;
  complexityMode: ComplexityMode;
  onChange: (next: LightingSettings) => void;
  onReset: () => void;
  onOpenGuideSection?: (guideId: string) => void;
}

export const LightingPanel: React.FC<LightingPanelProps> = ({
  lighting,
  complexityMode,
  onChange,
  onReset,
  onOpenGuideSection,
}) => {
  const update = (patch: Partial<LightingSettings>) =>
    onChange({ ...lighting, ...patch });

  const applyClassicSetup = (presetId: string) => {
    const found = CLASSIC_LIGHTING_SETUPS.find((s) => s.id === presetId);
    if (!found) {
      update({ presetId: '' });
      return;
    }
    onChange({
      ...lighting,
      presetId: found.id,
      ...found.patch,
      key: { ...lighting.key, ...(found.patch.key ?? {}) },
      fill: { ...lighting.fill, ...(found.patch.fill ?? {}) },
      rim: { ...lighting.rim, ...(found.patch.rim ?? {}) },
      backgroundLight: {
        ...lighting.backgroundLight,
        ...(found.patch.backgroundLight ?? {}),
      },
    });
  };

  return (
    <section className="space-y-5">
      <SectionHeader
        title="Lighting Studio"
        description="Start from a classic lighting recipe or dial individual key, fill, rim, and practical sources."
        onReset={onReset}
      />

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold uppercase tracking-wide text-[var(--studio-muted)]">
            Classic Lighting Setups (20)
          </label>
          {lighting.presetId && (
            <button
              type="button"
              onClick={() => update({ presetId: '' })}
              className="text-xs text-[var(--studio-accent)] hover:underline"
            >
              Clear setup selection
            </button>
          )}
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {CLASSIC_LIGHTING_SETUPS.map((setup) => {
            const active = lighting.presetId === setup.id;
            return (
              <button
                key={setup.id}
                type="button"
                onClick={() => applyClassicSetup(setup.id)}
                className={`rounded-md border p-3 text-left transition-colors ${
                  active
                    ? 'border-[var(--studio-accent)] bg-[var(--studio-accent)]/12'
                    : 'border-[var(--studio-border)] bg-[var(--studio-surface-2)] hover:border-[var(--studio-accent)]/60'
                }`}
              >
                <div className="text-sm font-medium text-[var(--studio-text)]">
                  {setup.name}
                </div>
                <div className="mt-0.5 text-xs text-[var(--studio-muted)]">
                  {setup.summary}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <MultiSelectButtons
        label="Light Quality"
        selected={lighting.qualities}
        onChange={(vals) => update({ qualities: vals })}
        options={LIGHTING_QUALITY_OPTIONS}
        guideId="hard-vs-soft-lighting"
        onOpenGuideSection={onOpenGuideSection}
      />

      <MultiSelectButtons
        label="Lighting Direction & Pattern"
        selected={lighting.directions}
        onChange={(vals) => update({ directions: vals })}
        options={filterByComplexity(LIGHTING_DIRECTION_OPTIONS, complexityMode)}
        guideId="rembrandt-lighting"
        onOpenGuideSection={onOpenGuideSection}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <SelectField
          label="Lighting Ratio"
          value={lighting.ratio}
          onChange={(v) => update({ ratio: v })}
          options={LIGHTING_RATIO_OPTIONS}
          guideId="lighting-ratios"
          onOpenGuideSection={onOpenGuideSection}
        />
        <SelectField
          label="Shadow Density"
          value={lighting.shadowDensity}
          onChange={(v) => update({ shadowDensity: v })}
          options={SHADOW_DENSITY_OPTIONS}
        />
        <SelectField
          label="Color Temperature"
          value={lighting.colorTemperature}
          onChange={(v) => update({ colorTemperature: v })}
          options={COLOR_TEMP_OPTIONS}
          guideId="color-temperature"
          onOpenGuideSection={onOpenGuideSection}
        />
      </div>

      {lighting.ratio === 'Custom' && (
        <TextField
          label="Custom Lighting Ratio"
          value={lighting.customRatio}
          onChange={(v) => update({ customRatio: v })}
          placeholder="e.g. 6:1 dramatic key over deep ambient"
        />
      )}

      {lighting.colorTemperature === 'custom' && (
        <SliderControl
          label="Custom Kelvin"
          value={lighting.customKelvin}
          min={1800}
          max={10000}
          step={100}
          unit="K"
          onChange={(val) => update({ customKelvin: val })}
        />
      )}

      <MultiSelectButtons
        label="Practical Light Sources"
        selected={lighting.practicalLights}
        onChange={(vals) => update({ practicalLights: vals })}
        options={PRACTICAL_LIGHT_OPTIONS}
      />

      {lighting.practicalLights.length > 0 && (
        <TextField
          label="Practical Light Details"
          value={lighting.practicalNotes}
          onChange={(v) => update({ practicalNotes: v })}
          placeholder="e.g. warm brass desk lamp on the left table, neon sign outside wet window"
        />
      )}

      {isModeAtLeast(complexityMode, 'advanced') && (
        <>
          <ExpandablePanel
            title="Independent Key, Fill, Rim & Background Lights"
            subtitle="Configure multi-light studio intensity, softness, and separation"
            defaultOpen={complexityMode === 'expert'}
          >
            <div className="space-y-4">
              <ToggleControl
                label="Key Light"
                description="Main directional light establishing form and shadow pattern"
                checked={lighting.key.present}
                onChange={(checked) =>
                  update({ key: { ...lighting.key, present: checked } })
                }
              />
              {lighting.key.present && (
                <div className="grid gap-3 sm:grid-cols-3 pl-2">
                  <TextField
                    label="Key Direction"
                    value={lighting.key.direction}
                    onChange={(v) =>
                      update({ key: { ...lighting.key, direction: v } })
                    }
                    placeholder="e.g. elevated 45° left"
                  />
                  <TextField
                    label="Key Hardness"
                    value={lighting.key.hardness}
                    onChange={(v) =>
                      update({ key: { ...lighting.key, hardness: v } })
                    }
                    placeholder="e.g. soft / medium / hard"
                  />
                  <SliderControl
                    label="Key Intensity"
                    value={lighting.key.intensity}
                    min={10}
                    max={100}
                    unit="%"
                    onChange={(val) =>
                      update({ key: { ...lighting.key, intensity: val } })
                    }
                  />
                </div>
              )}

              <ToggleControl
                label="Fill Light"
                description="Lifts shadow density on the non-key side"
                checked={lighting.fill.present}
                onChange={(checked) =>
                  update({ fill: { ...lighting.fill, present: checked } })
                }
              />
              {lighting.fill.present && (
                <div className="grid gap-3 sm:grid-cols-3 pl-2">
                  <TextField
                    label="Fill Direction"
                    value={lighting.fill.direction}
                    onChange={(v) =>
                      update({ fill: { ...lighting.fill, direction: v } })
                    }
                    placeholder="e.g. opposite camera axis"
                  />
                  <TextField
                    label="Fill Softness"
                    value={lighting.fill.softness}
                    onChange={(v) =>
                      update({ fill: { ...lighting.fill, softness: v } })
                    }
                    placeholder="e.g. very soft bounce"
                  />
                  <SliderControl
                    label="Fill Intensity"
                    value={lighting.fill.intensity}
                    min={5}
                    max={100}
                    unit="%"
                    onChange={(val) =>
                      update({ fill: { ...lighting.fill, intensity: val } })
                    }
                  />
                </div>
              )}

              <ToggleControl
                label="Rim / Hair Light"
                description="Carves edge separation behind the subject"
                checked={lighting.rim.present}
                onChange={(checked) =>
                  update({ rim: { ...lighting.rim, present: checked } })
                }
              />
              {lighting.rim.present && (
                <div className="grid gap-3 sm:grid-cols-3 pl-2">
                  <TextField
                    label="Rim Position"
                    value={lighting.rim.position}
                    onChange={(v) =>
                      update({ rim: { ...lighting.rim, position: v } })
                    }
                    placeholder="e.g. rear-right elevated"
                  />
                  <TextField
                    label="Rim Color / Edge"
                    value={lighting.rim.color}
                    onChange={(v) =>
                      update({ rim: { ...lighting.rim, color: v } })
                    }
                    placeholder="e.g. cool cyan / crisp"
                  />
                  <SliderControl
                    label="Rim Intensity"
                    value={lighting.rim.intensity}
                    min={10}
                    max={100}
                    unit="%"
                    onChange={(val) =>
                      update({ rim: { ...lighting.rim, intensity: val } })
                    }
                  />
                </div>
              )}

              <ToggleControl
                label="Background Light"
                description="Dedicated wash, gradient, or gobo pattern on the backdrop"
                checked={lighting.backgroundLight.present}
                onChange={(checked) =>
                  update({
                    backgroundLight: {
                      ...lighting.backgroundLight,
                      present: checked,
                    },
                  })
                }
              />
              {lighting.backgroundLight.present && (
                <div className="grid gap-3 sm:grid-cols-3 pl-2">
                  <TextField
                    label="Backdrop Style"
                    value={lighting.backgroundLight.style}
                    onChange={(v) =>
                      update({
                        backgroundLight: {
                          ...lighting.backgroundLight,
                          style: v,
                        },
                      })
                    }
                    placeholder="e.g. subtle spotlight gradient"
                  />
                  <TextField
                    label="Backdrop Color"
                    value={lighting.backgroundLight.color}
                    onChange={(v) =>
                      update({
                        backgroundLight: {
                          ...lighting.backgroundLight,
                          color: v,
                        },
                      })
                    }
                    placeholder="e.g. warm slate"
                  />
                  <SliderControl
                    label="Backdrop Intensity"
                    value={lighting.backgroundLight.intensity}
                    min={10}
                    max={100}
                    unit="%"
                    onChange={(val) =>
                      update({
                        backgroundLight: {
                          ...lighting.backgroundLight,
                          intensity: val,
                        },
                      })
                    }
                  />
                </div>
              )}
            </div>
          </ExpandablePanel>

          <MultiSelectButtons
            label="Light Modifiers & Shaping"
            selected={lighting.modifiers}
            onChange={(vals) => update({ modifiers: vals })}
            options={LIGHTING_MODIFIER_OPTIONS}
            guideId="softboxes-modifiers"
            onOpenGuideSection={onOpenGuideSection}
          />
        </>
      )}

      <MultiSelectButtons
        label="Atmospheric Light Effects"
        selected={lighting.atmosphericEffects}
        onChange={(vals) => update({ atmosphericEffects: vals })}
        options={ATMOSPHERIC_EFFECT_OPTIONS}
        guideId="volumetric-light"
        onOpenGuideSection={onOpenGuideSection}
      />

      {lighting.atmosphericEffects.length > 0 && (
        <SelectField
          label="Atmospheric Effect Intensity"
          value={lighting.atmosphericIntensity}
          onChange={(v) =>
            update({
              atmosphericIntensity: v as LightingSettings['atmosphericIntensity'],
            })
          }
          options={[
            { value: 'subtle', label: 'Subtle' },
            { value: 'moderate', label: 'Moderate' },
            { value: 'strong', label: 'Strong' },
            { value: 'extreme', label: 'Extreme' },
          ]}
        />
      )}

      <TextAreaField
        label="Lighting Notes"
        value={lighting.lightingNotes}
        onChange={(v) => update({ lightingNotes: v })}
        rows={2}
        placeholder="Any additional notes on bounce, window light motivation, or shadow falloff..."
      />
    </section>
  );
};
