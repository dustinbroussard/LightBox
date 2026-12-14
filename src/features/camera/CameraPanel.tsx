import React from 'react';
import {
  APERTURE_OPTIONS,
  ASPECT_RATIO_OPTIONS,
  CAMERA_ANGLE_OPTIONS,
  CAMERA_MOVEMENT_OPTIONS,
  COMPOSITION_OPTIONS,
  DEPTH_OF_FIELD_OPTIONS,
  FOCAL_LENGTH_OPTIONS,
  FOCAL_POINT_OPTIONS,
  FOCUS_BEHAVIOR_OPTIONS,
  LENS_CHARACTER_OPTIONS,
  PERSPECTIVE_OPTIONS,
  SHOT_TYPE_OPTIONS,
} from '../../data/catalogs';
import {
  ExpandablePanel,
  MultiSelectButtons,
  SectionHeader,
  SelectField,
  TextAreaField,
  TextField,
  filterByComplexity,
  isModeAtLeast,
} from '../../components/forms/StudioControls';
import type { CameraSettings, ComplexityMode } from '../../types/lightbox';

interface CameraPanelProps {
  camera: CameraSettings;
  complexityMode: ComplexityMode;
  onChange: (next: CameraSettings) => void;
  onReset: () => void;
  onOpenGuideSection?: (guideId: string) => void;
  hideAspectRatio?: boolean;
}

export const CameraPanel: React.FC<CameraPanelProps> = ({
  camera,
  complexityMode,
  onChange,
  onReset,
  onOpenGuideSection,
  hideAspectRatio = false,
}) => {
  const update = (patch: Partial<CameraSettings>) => onChange({ ...camera, ...patch });

  return (
    <section className="space-y-5">
      <SectionHeader
        title="Camera, Framing & Optics"
        description="Define how the frame is composed, how close the lens sits, and how sharply background planes resolve."
        onReset={onReset}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="Shot Type"
          value={camera.shotType}
          onChange={(v) => update({ shotType: v })}
          options={filterByComplexity(SHOT_TYPE_OPTIONS, complexityMode)}
          hint="Sets how much of the subject or environment fills the frame."
          onOpenGuideSection={onOpenGuideSection}
        />
        <SelectField
          label="Camera Angle"
          value={camera.cameraAngle}
          onChange={(v) => update({ cameraAngle: v })}
          options={filterByComplexity(CAMERA_ANGLE_OPTIONS, complexityMode)}
          hint="Vertical height and rotational tilt relative to the subject."
          onOpenGuideSection={onOpenGuideSection}
        />
      </div>

      {complexityMode === 'expert' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Custom Shot Framing"
            value={camera.customShotDescription}
            onChange={(v) => update({ customShotDescription: v })}
            placeholder="e.g. tight knees-up architectural frame"
          />
          <TextField
            label="Custom Camera Angle"
            value={camera.customAngleDescription}
            onChange={(v) => update({ customAngleDescription: v })}
            placeholder="e.g. 15° upward tilt from curb level"
          />
        </div>
      )}

      <MultiSelectButtons
        label="Composition Patterns"
        selected={camera.compositions}
        onChange={(vals) => update({ compositions: vals })}
        options={filterByComplexity(COMPOSITION_OPTIONS, complexityMode)}
        guideId="rule-of-thirds"
        onOpenGuideSection={onOpenGuideSection}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="Primary Focal Point"
          value={camera.focalPoint}
          onChange={(v) => update({ focalPoint: v })}
          options={FOCAL_POINT_OPTIONS}
        />
        {!hideAspectRatio && (
          <SelectField
            label="Aspect Ratio"
            value={camera.aspectRatio}
            onChange={(v) => update({ aspectRatio: v })}
            options={ASPECT_RATIO_OPTIONS}
          />
        )}
      </div>

      {!hideAspectRatio && camera.aspectRatio === 'custom' && (
        <TextField
          label="Custom Aspect Ratio"
          value={camera.customAspectRatio}
          onChange={(v) => update({ customAspectRatio: v })}
          placeholder="e.g. 5:4 or 21:9"
        />
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="Focal Length"
          value={camera.focalLength}
          onChange={(v) => update({ focalLength: v })}
          options={filterByComplexity(FOCAL_LENGTH_OPTIONS, complexityMode)}
          guideId="lens-focal-length"
          hint="Short lenses widen space; long lenses isolate faces and compress distance."
          onOpenGuideSection={onOpenGuideSection}
        />
        <SelectField
          label="Aperture & Bokeh"
          value={camera.aperture}
          onChange={(v) => update({ aperture: v })}
          options={filterByComplexity(APERTURE_OPTIONS, complexityMode)}
          guideId="aperture"
          hint="Lower numbers (f/1.4–f/2) melt backgrounds; higher numbers (f/8–f/16) keep scenes crisp."
          onOpenGuideSection={onOpenGuideSection}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="Depth of Field"
          value={camera.depthOfField}
          onChange={(v) => update({ depthOfField: v })}
          options={DEPTH_OF_FIELD_OPTIONS}
          guideId="depth-of-field"
          onOpenGuideSection={onOpenGuideSection}
        />
        <SelectField
          label="Focus Behavior"
          value={camera.focusBehavior}
          onChange={(v) => update({ focusBehavior: v })}
          options={FOCUS_BEHAVIOR_OPTIONS}
        />
      </div>

      {isModeAtLeast(complexityMode, 'advanced') && (
        <ExpandablePanel
          title="Optical Character, Distance & Motion"
          subtitle="Lens rendering, spatial perspective compression, and still motion impression"
          defaultOpen={complexityMode === 'expert'}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField
              label="Lens Character"
              value={camera.lensCharacter}
              onChange={(v) => update({ lensCharacter: v })}
              options={filterByComplexity(LENS_CHARACTER_OPTIONS, complexityMode)}
              guideId="anamorphic-lenses"
              onOpenGuideSection={onOpenGuideSection}
            />
            <SelectField
              label="Perspective Type"
              value={camera.perspectiveType}
              onChange={(v) => update({ perspectiveType: v })}
              options={PERSPECTIVE_OPTIONS}
              guideId="perspective-distortion"
              onOpenGuideSection={onOpenGuideSection}
            />
          </div>

          {camera.lensCharacter === 'specialty or experimental lens' && (
            <TextField
              label="Custom Lens Description"
              value={camera.customLensDescription}
              onChange={(v) => update({ customLensDescription: v })}
              placeholder="e.g. Petzval swirl bokeh brass lens"
            />
          )}

          <SelectField
            label="Camera Movement Impression"
            value={camera.cameraMovementImpression}
            onChange={(v) => update({ cameraMovementImpression: v })}
            options={CAMERA_MOVEMENT_OPTIONS}
            hint="Conveys stillness, handheld immediacy, or fluid sweep within a single still image."
          />

          {complexityMode === 'expert' && (
            <div className="grid gap-4 sm:grid-cols-3">
              <TextField
                label="Camera-to-Subject Distance"
                value={camera.cameraToSubjectDistance}
                onChange={(v) => update({ cameraToSubjectDistance: v })}
                placeholder="e.g. 2.5 meters"
                guideId="camera-distance"
                onOpenGuideSection={onOpenGuideSection}
              />
              <TextField
                label="Camera Height"
                value={camera.cameraHeight}
                onChange={(v) => update({ cameraHeight: v })}
                placeholder="e.g. chest height"
              />
              <TextField
                label="Subject-to-Background"
                value={camera.subjectToBackgroundDistance}
                onChange={(v) => update({ subjectToBackgroundDistance: v })}
                placeholder="e.g. 6 meters clear separation"
              />
            </div>
          )}

          <TextAreaField
            label="Composition Notes"
            value={camera.compositionNotes}
            onChange={(v) => update({ compositionNotes: v })}
            rows={2}
            placeholder="Optional framing instructions, headroom, or foreground obstruction notes..."
          />
        </ExpandablePanel>
      )}
    </section>
  );
};
