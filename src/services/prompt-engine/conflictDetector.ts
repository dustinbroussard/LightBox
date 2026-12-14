import type { ConflictWarning, ProjectDataSnapshot } from '../../types/lightbox';

export function detectPromptConflicts(data: ProjectDataSnapshot): ConflictWarning[] {
  const warnings: ConflictWarning[] = [];
  const l = data.lighting;
  const c = data.camera;
  const ad = data.artDirection;

  // 1. High-key illumination vs. very deep / black shadows
  const isHighKey =
    l.presetId === 'high-key-studio' ||
    (l.ratio === '1:1' && l.shadowDensity === 'open shadows');
  const isVeryDarkShadows =
    l.shadowDensity === 'deep shadows' ||
    l.shadowDensity === 'nearly black shadows' ||
    l.ratio === '8:1' ||
    l.ratio === 'Extreme contrast';

  if (
    (l.presetId === 'high-key-studio' || l.qualities.includes('broad ambient illumination')) &&
    isVeryDarkShadows &&
    !isHighKey
  ) {
    warnings.push({
      id: 'high-key-vs-deep-shadows',
      title: 'Bright high-key light conflicts with deep shadows',
      description:
        'High-key studio illumination floods the frame evenly, which works against deep or nearly black shadows.',
      resolutionLabel: 'Open shadows for high-key',
      resolve: (snap) => ({
        ...snap,
        lighting: {
          ...snap.lighting,
          shadowDensity: 'open shadows',
          ratio: '2:1',
        },
      }),
    });
  }

  // 2. Extremely shallow DOF vs. everything in focus / narrow f-stop
  const wideAperture = ['f/1.2', 'f/1.4', 'f/1.8', 'f/2'].includes(c.aperture);
  const narrowAperture = ['f/11', 'f/16'].includes(c.aperture);
  if (wideAperture && (c.depthOfField === 'everything in focus' || c.depthOfField === 'deep')) {
    warnings.push({
      id: 'wide-aperture-vs-deep-dof',
      title: 'Wide aperture conflicts with deep focus',
      description: `${c.aperture} naturally blurs backgrounds rather than keeping everything in focus.`,
      resolutionLabel: 'Set shallow depth of field',
      resolve: (snap) => ({
        ...snap,
        camera: { ...snap.camera, depthOfField: 'shallow' },
      }),
    });
  } else if (
    narrowAperture &&
    (c.depthOfField === 'extremely shallow' || c.depthOfField === 'shallow')
  ) {
    warnings.push({
      id: 'narrow-aperture-vs-shallow-dof',
      title: 'Narrow aperture conflicts with shallow bokeh',
      description: `${c.aperture} keeps deep scenery sharp rather than creating shallow background blur.`,
      resolutionLabel: 'Use f/2 for shallow DOF',
      resolve: (snap) => ({
        ...snap,
        camera: { ...snap.camera, aperture: 'f/2' },
      }),
    });
  }

  // 3. Full-body / extreme wide shot vs. eye-level close focus behavior
  const isVeryWide = ['extreme wide shot', 'wide establishing shot', 'full-body shot'].includes(
    c.shotType
  );
  if (isVeryWide && (c.focusBehavior === 'eyes sharply focused' || c.focalPoint === 'eyes')) {
    warnings.push({
      id: 'wide-shot-vs-eye-focus',
      title: 'Wide framing conflicts with macro eye focus',
      description: `In a ${c.shotType}, the subject's eyes occupy very few pixels compared to full-figure or scene focus.`,
      resolutionLabel: 'Focus on subject / overall scene',
      resolve: (snap) => ({
        ...snap,
        camera: {
          ...snap.camera,
          focusBehavior: 'subject sharply focused',
          focalPoint: c.shotType === 'full-body shot' ? 'full figure' : 'overall scene',
        },
      }),
    });
  }

  // 4. Monochrome vs. high color saturation
  const isMono =
    ad.palettePreset === 'monochrome' || Boolean(ad.monochromeTreatment);
  const isHighSat =
    ad.saturation === 'rich saturation' ||
    ad.saturation === 'vibrant' ||
    ad.palettePreset === 'high saturation' ||
    ad.palettePreset === 'neon';
  if (isMono && isHighSat) {
    warnings.push({
      id: 'monochrome-vs-saturation',
      title: 'Monochrome treatment conflicts with high saturation',
      description:
        'Black-and-white / monochrome grading removes color saturation, conflicting with vibrant saturation settings.',
      resolutionLabel: 'Clear saturation override',
      resolve: (snap) => ({
        ...snap,
        artDirection: {
          ...snap.artDirection,
          saturation: '',
        },
      }),
    });
  }

  // 5. Preserve clothing lock vs. replace clothing operation
  const replacesClothing = data.editing.enabled && data.editing.operations.includes('replace clothing');
  const locksClothing =
    data.editing.preservationLocks.clothingUnlessChanged ||
    (data.workspace === 'portrait' &&
      data.portrait.preserveIdentity &&
      data.portrait.preserveControls.clothing);

  if (replacesClothing && locksClothing) {
    warnings.push({
      id: 'preserve-vs-replace-clothing',
      title: 'Clothing preservation conflicts with replacing clothing',
      description:
        'You requested replacing clothing while a continuity lock is holding the original outfit unchanged.',
      resolutionLabel: 'Unlock clothing for edit',
      resolve: (snap) => ({
        ...snap,
        portrait: {
          ...snap.portrait,
          preserveControls: { ...snap.portrait.preserveControls, clothing: false },
        },
        editing: {
          ...snap.editing,
          preservationLocks: { ...snap.editing.preservationLocks, clothingUnlessChanged: false },
        },
      }),
    });
  }

  const ignored = new Set(data.outputSettings.ignoredConflictIds);
  return warnings.filter((w) => !ignored.has(w.id));
}
