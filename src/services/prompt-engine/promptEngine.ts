import {
  CINEMATIC_STYLE_PRESETS,
  COVER_ASPECT_RATIOS,
  REFERENCE_PURPOSES,
} from '../../data/catalogs';
import { CLASSIC_LIGHTING_SETUPS } from '../../data/lightingCatalog';
import type {
  CharacterProfile,
  GeneratedPromptOutput,
  ProjectDataSnapshot,
  PromptSectionBlock,
  PromptVersion,
  ReferenceAsset,
} from '../../types/lightbox';

function clean(value: string | undefined | null): string {
  return (value ?? '').trim();
}

function joinList(items: string[], conjunction = 'and'): string {
  const valid = items.map((s) => s.trim()).filter(Boolean);
  if (valid.length === 0) return '';
  if (valid.length === 1) return valid[0];
  if (valid.length === 2) return `${valid[0]} ${conjunction} ${valid[1]}`;
  return `${valid.slice(0, -1).join(', ')}, ${conjunction} ${valid[valid.length - 1]}`;
}

function sentenceCase(text: string): string {
  const t = text.trim();
  if (!t) return '';
  return t.charAt(0).toUpperCase() + t.slice(1);
}

function ensurePeriod(text: string): string {
  const t = text.trim();
  if (!t) return '';
  return /[.!?]$/.test(t) ? t : `${t}.`;
}

function resolveOption(value: string, customValue?: string): string {
  const v = clean(value);
  if (!v || v === 'none' || v === 'no preference') return '';
  if (v === 'custom' || v === 'other' || v === 'Custom' || v === 'other custom edit') {
    return clean(customValue);
  }
  return v;
}

function indefiniteArticle(phrase: string): 'a' | 'an' {
  const t = phrase.trim().toLowerCase();
  if (!t) return 'a';
  if (/^(8|11|18|80|85)\b|^(8|11|18|80|85)mm/.test(t)) return 'an';
  if (/^[aeiou]/.test(t)) return 'an';
  return 'a';
}

export interface ComposeOptions {
  characters?: CharacterProfile[];
  references?: ReferenceAsset[];
}

export function composePrompt(
  data: ProjectDataSnapshot,
  options: ComposeOptions = {}
): GeneratedPromptOutput {
  const { characters = [], references = [] } = options;
  const { detailLevel, profile, customProfilePrefix, customProfileSuffix } =
    data.outputSettings;
  const isConcise = detailLevel === 'concise';
  const isDetailed = detailLevel === 'detailed' || detailLevel === 'technical';
  const isTechnical = detailLevel === 'technical';

  const sections: PromptSectionBlock[] = [];

  // 1. Editing directive (if enabled, prioritize clear intent upfront for edit workflows)
  if (data.editing.enabled) {
    const editParts: string[] = [];
    const ops = data.editing.operations
      .map((op) => (op === 'other custom edit' ? clean(data.editing.customEditInstruction) : op))
      .filter(Boolean);
    if (ops.length > 0) {
      editParts.push(`Edit the source image to ${joinList(ops)}`);
    } else if (clean(data.editing.customEditInstruction)) {
      editParts.push(`Edit the source image: ${clean(data.editing.customEditInstruction)}`);
    }
    if (clean(data.editing.whatShouldChange)) {
      editParts.push(`specifically changing ${clean(data.editing.whatShouldChange)}`);
    }
    if (editParts.length > 0) {
      sections.push({
        id: 'editing-intent',
        title: 'Editing Objective',
        text: ensurePeriod(editParts.join(', ')),
      });
    }
  }

  // 2. Concept Brief & Framing Overview
  const activeApproach = data.concept.approaches.find(
    (a) => a.id === data.concept.activeApproachId
  );
  const overviewParts: string[] = [];

  if (data.workspace === 'portrait') {
    const style = clean(data.portrait.portraitStyle);
    const medium = resolveOption(data.artDirection.visualMedium, data.artDirection.customMedium);
    const shot = resolveOption(data.camera.shotType, data.camera.customShotDescription);
    const leadBits = [shot, style || (medium ? `${medium} portrait` : '')].filter(Boolean);
    if (leadBits.length > 0) {
      overviewParts.push(`A ${leadBits.join(' ')}`);
    }
  } else if (data.workspace === 'cinematic') {
    const styleDef = CINEMATIC_STYLE_PRESETS.find((s) => s.id === data.cinematic.stylePresetId);
    const shotLang = clean(data.cinematic.cinematicShotLanguage);
    const shot = resolveOption(data.camera.shotType, data.camera.customShotDescription);
    const lead = [styleDef ? `${styleDef.name} cinematic still` : 'Cinematic film still', shotLang || shot]
      .filter(Boolean)
      .join(', framed as a ');
    overviewParts.push(lead);
  } else if (data.workspace === 'cover-art') {
    const purpose = resolveOption(data.coverArt.artworkPurpose, data.coverArt.customPurpose);
    const approach = clean(data.coverArt.conceptApproach);
    const style = resolveOption(data.coverArt.visualStyle, data.coverArt.customVisualStyle);
    const leadBits = [style, purpose || 'cover artwork', approach ? `using a ${approach}` : ''].filter(
      Boolean
    );
    if (leadBits.length > 0) {
      overviewParts.push(sentenceCase(leadBits.join(' ')));
    }
  }

  if (data.concept.enabled) {
    if (clean(data.concept.visualConcept)) {
      overviewParts.push(`Concept direction: ${clean(data.concept.visualConcept)}`);
    }
    if (activeApproach) {
      overviewParts.push(
        `Visual approach (${activeApproach.approachType}): ${activeApproach.title}${
          clean(activeApproach.description) ? ` — ${clean(activeApproach.description)}` : ''
        }`
      );
    }
    if (!isConcise) {
      const briefDetails: string[] = [];
      if (clean(data.concept.songOrConceptTitle)) {
        briefDetails.push(`for "${clean(data.concept.songOrConceptTitle)}"`);
      }
      if (clean(data.concept.storyPremise)) {
        briefDetails.push(clean(data.concept.storyPremise));
      }
      if (clean(data.concept.visualIdeasImagined)) {
        briefDetails.push(`incorporating ${clean(data.concept.visualIdeasImagined)}`);
      }
      if (briefDetails.length > 0) {
        overviewParts.push(briefDetails.join(', '));
      }
    }
  }

  if (overviewParts.length > 0) {
    sections.push({
      id: 'overview',
      title: 'Creative Overview',
      text: ensurePeriod(overviewParts.join('. ')),
    });
  }

  // 3. Attached Characters (Portrait & Cinematic & Cover Art)
  const charSentences: string[] = [];
  for (const attachment of data.characterAttachments) {
    const profileChar = characters.find((c) => c.id === attachment.characterId);
    if (!profileChar) continue;
    const descPieces: string[] = [];
    if (clean(profileChar.shortDescription)) descPieces.push(clean(profileChar.shortDescription));
    if (!isConcise) {
      if (clean(profileChar.facialCharacteristics)) descPieces.push(clean(profileChar.facialCharacteristics));
      if (clean(profileChar.hair)) descPieces.push(`hair: ${clean(profileChar.hair)}`);
      if (clean(profileChar.eyes)) descPieces.push(`eyes: ${clean(profileChar.eyes)}`);
      if (clean(profileChar.complexion)) descPieces.push(clean(profileChar.complexion));
      if (clean(profileChar.buildAndProportions)) descPieces.push(clean(profileChar.buildAndProportions));
      if (clean(profileChar.distinctiveFeatures)) descPieces.push(clean(profileChar.distinctiveFeatures));
      if (clean(profileChar.tattoosAndMarks)) descPieces.push(clean(profileChar.tattoosAndMarks));
    }
    const clothing = clean(attachment.overrideClothing) || clean(profileChar.typicalClothing);
    if (clothing) descPieces.push(`wearing ${clothing}`);
    const expression = clean(attachment.overrideExpression) || clean(profileChar.typicalExpression);
    if (expression) descPieces.push(`with a ${expression} expression`);
    const pose = clean(attachment.overridePose) || clean(profileChar.postureAndDemeanor);
    if (pose) descPieces.push(pose);
    if (clean(attachment.overrideNotes)) descPieces.push(clean(attachment.overrideNotes));
    if (profileChar.essentialTraits.length > 0) {
      descPieces.push(`maintaining essential traits (${profileChar.essentialTraits.join(', ')})`);
    }
    if (clean(profileChar.continuityNotes) && isDetailed) {
      descPieces.push(`continuity: ${clean(profileChar.continuityNotes)}`);
    }
    charSentences.push(`${profileChar.name}: ${descPieces.join(', ')}`);
  }

  // 4. Workspace-specific Subject / Narrative / Metaphor
  if (data.workspace === 'portrait') {
    const p = data.portrait;
    const subjectChunks: string[] = [];
    const nameOrDesc = [clean(p.subjectName), clean(p.ageRange), clean(p.subjectDescription)]
      .filter(Boolean)
      .join(', ');
    if (nameOrDesc) subjectChunks.push(nameOrDesc);

    const physical: string[] = [];
    if (clean(p.facialCharacteristics)) physical.push(clean(p.facialCharacteristics));
    const hair = [clean(p.hairLength), clean(p.hairTexture), clean(p.hairColor)]
      .filter(Boolean)
      .join(' ');
    if (hair) physical.push(`${hair} hair`);
    if (clean(p.eyeColor)) physical.push(`${clean(p.eyeColor)} eyes`);
    if (clean(p.skinToneAndUndertones)) physical.push(`${clean(p.skinToneAndUndertones)} skin`);
    if (clean(p.distinctiveFeatures)) physical.push(clean(p.distinctiveFeatures));
    if (clean(p.tattoos)) physical.push(`tattoos: ${clean(p.tattoos)}`);
    if (clean(p.scarsOrMarks)) physical.push(clean(p.scarsOrMarks));
    if (clean(p.otherIdentityDetails) && !isConcise) physical.push(clean(p.otherIdentityDetails));

    if (physical.length > 0) {
      subjectChunks.push(physical.join(', '));
    }

    const combinedCharacters = [...charSentences];
    if (subjectChunks.length > 0) {
      combinedCharacters.unshift(subjectChunks.join(' featuring '));
    }

    if (combinedCharacters.length > 0) {
      sections.push({
        id: 'subject',
        title: 'Subject & Identity',
        text: ensurePeriod(combinedCharacters.join('. ')),
      });
    }

    // Wardrobe
    const g = p.garments;
    const wardrobeStyle = resolveOption(p.wardrobeStyle, p.customWardrobeStyle);
    const garmentItems = [
      g.dressOrGown,
      g.jacketOrCoat,
      g.top,
      g.bottom,
      g.footwear,
    ]
      .map(clean)
      .filter(Boolean);
    const materialMeta = [g.fit, g.color, g.pattern, g.fabric, g.texture]
      .map(clean)
      .filter(Boolean);
    const wardrobeParts: string[] = [];
    if (wardrobeStyle) wardrobeParts.push(`${wardrobeStyle} wardrobe`);
    if (garmentItems.length > 0) {
      wardrobeParts.push(
        `${materialMeta.length > 0 ? `${materialMeta.join(' ')} ` : ''}${joinList(garmentItems)}`
      );
    } else if (materialMeta.length > 0) {
      wardrobeParts.push(`garments in ${materialMeta.join(' ')}`);
    }
    if (clean(g.accessories)) wardrobeParts.push(`styled with ${clean(g.accessories)}`);
    if (clean(p.outfitReferenceNotes) && !isConcise) {
      wardrobeParts.push(clean(p.outfitReferenceNotes));
    }

    if (wardrobeParts.length > 0) {
      sections.push({
        id: 'wardrobe',
        title: 'Wardrobe & Styling',
        text: ensurePeriod(`Dressed in ${wardrobeParts.join(', ')}`),
      });
    }

    // Pose & Expression
    const pose = resolveOption(p.pose, p.customPoseDescription);
    const posture = clean(p.posture);
    const expr = resolveOption(p.expression, p.customExpression);
    const actionParts: string[] = [];
    if (pose) actionParts.push(pose);
    if (posture) actionParts.push(`with a ${posture} posture`);
    if (expr) actionParts.push(`carrying a ${expr} expression`);

    if (actionParts.length > 0) {
      sections.push({
        id: 'pose-expression',
        title: 'Pose & Expression',
        text: ensurePeriod(`The subject is ${actionParts.join(', ')}`),
      });
    }
  } else if (data.workspace === 'cinematic') {
    const c = data.cinematic;
    const sceneSubjectParts: string[] = [];
    if (clean(c.primarySubject)) sceneSubjectParts.push(clean(c.primarySubject));
    if (clean(c.mainAction)) sceneSubjectParts.push(clean(c.mainAction));
    if (clean(c.whatIsHappening)) sceneSubjectParts.push(clean(c.whatIsHappening));
    if (clean(c.secondarySubjects)) sceneSubjectParts.push(`alongside ${clean(c.secondarySubjects)}`);
    if (charSentences.length > 0) sceneSubjectParts.push(charSentences.join('. '));

    if (!isConcise) {
      if (clean(c.importantObjects)) sceneSubjectParts.push(`key props: ${clean(c.importantObjects)}`);
      if (clean(c.visualSymbolism)) sceneSubjectParts.push(`visual symbolism: ${clean(c.visualSymbolism)}`);
    }
    if (isDetailed) {
      if (clean(c.happenedBefore)) sceneSubjectParts.push(`immediately after ${clean(c.happenedBefore)}`);
      if (clean(c.aboutToHappen)) sceneSubjectParts.push(`building tension toward ${clean(c.aboutToHappen)}`);
      if (clean(c.viewerEmotion)) sceneSubjectParts.push(`evoking ${clean(c.viewerEmotion)}`);
      if (clean(c.sceneNotes)) sceneSubjectParts.push(clean(c.sceneNotes));
    }

    if (sceneSubjectParts.length > 0) {
      sections.push({
        id: 'scene-narrative',
        title: 'Scene & Narrative',
        text: ensurePeriod(sentenceCase(sceneSubjectParts.join('. '))),
      });
    }

    // Location & Environment
    const locParts: string[] = [];
    const loc =
      clean(c.customLocation) || clean(c.locationExample) || (c.locationCategory ? `${c.locationCategory} setting` : '');
    if (loc) locParts.push(`Set in ${loc}`);
    if (clean(c.timeOfDay)) locParts.push(`during ${clean(c.timeOfDay)}`);
    const weather = resolveOption(c.weather, c.customWeather);
    if (weather) locParts.push(`under ${weather} conditions`);
    if (clean(c.seasonAndConditions)) locParts.push(clean(c.seasonAndConditions));
    if (clean(c.environmentalDetails) && !isConcise) locParts.push(clean(c.environmentalDetails));

    if (locParts.length > 0) {
      sections.push({
        id: 'environment',
        title: 'Location & Environment',
        text: ensurePeriod(locParts.join(', ')),
      });
    }

    // Spatial Blocking
    const b = c.blocking;
    const blockingParts: string[] = [];
    const fg = [...b.foregroundElements, clean(b.foregroundNotes)].filter(Boolean);
    if (fg.length > 0) blockingParts.push(`Foreground: ${fg.join(', ')}`);

    const mg = [
      b.midgroundPrimary ? `primary subject (${b.midgroundPrimary})` : '',
      b.midgroundSecondary ? `secondary presence (${b.midgroundSecondary})` : '',
      b.midgroundAction,
      b.midgroundObjects,
    ]
      .map(clean)
      .filter(Boolean);
    if (mg.length > 0) blockingParts.push(`Midground: ${mg.join(', ')}`);

    const bg = [
      b.backgroundArchitecture,
      b.backgroundLandscape,
      b.backgroundLighting,
      b.backgroundDetails,
      b.distantFigures,
      b.atmosphericElements,
    ]
      .map(clean)
      .filter(Boolean);
    if (bg.length > 0) blockingParts.push(`Background: ${bg.join(', ')}`);

    const relations = [
      b.characterCount ? `${b.characterCount} in frame` : '',
      b.framePosition ? `positioned ${b.framePosition}` : '',
      b.distanceBetweenSubjects ? `separation: ${b.distanceBetweenSubjects}` : '',
      b.relativeScale ? `scale: ${b.relativeScale}` : '',
      b.bodyOrientation,
      b.gazeDirection ? `gaze ${b.gazeDirection}` : '',
      b.subjectInteraction,
      b.subjectToCameraRelation,
      b.manualBlockingNotes,
    ]
      .map(clean)
      .filter(Boolean);

    if (relations.length > 0 && !isConcise) {
      blockingParts.push(`Staging & subject relationships: ${relations.join(', ')}`);
    }

    if (blockingParts.length > 0) {
      sections.push({
        id: 'blocking',
        title: 'Spatial Blocking',
        text: ensurePeriod(blockingParts.join('. ')),
      });
    }
  } else if (data.workspace === 'cover-art') {
    const ca = data.coverArt;
    const m = ca.metaphor;
    const metaphorParts: string[] = [];
    if (clean(m.centralMetaphor)) metaphorParts.push(`Central visual metaphor: ${clean(m.centralMetaphor)}`);
    if (clean(m.mainSymbolicObject)) {
      metaphorParts.push(`anchored by ${clean(m.mainSymbolicObject)} as the primary symbolic focal point`);
    }
    if (m.secondarySymbols.length > 0) {
      metaphorParts.push(`paired with secondary symbols including ${joinList(m.secondarySymbols)}`);
    }
    if (clean(m.visualContrast)) metaphorParts.push(`creating visual contrast through ${clean(m.visualContrast)}`);
    if (clean(m.environmentalSymbolism)) {
      metaphorParts.push(`environmental symbolism: ${clean(m.environmentalSymbolism)}`);
    }
    if (!isConcise) {
      if (clean(m.emotionalMessage)) metaphorParts.push(`communicating ${clean(m.emotionalMessage)}`);
      if (clean(m.immediatelyNoticeable)) {
        metaphorParts.push(`immediately recognizable element: ${clean(m.immediatelyNoticeable)}`);
      }
      if (clean(m.discoverLater) || clean(m.hiddenDetails)) {
        metaphorParts.push(
          `subtle details rewarding closer inspection: ${[clean(m.discoverLater), clean(m.hiddenDetails)]
            .filter(Boolean)
            .join(', ')}`
        );
      }
    }
    if (charSentences.length > 0) metaphorParts.push(charSentences.join('. '));

    if (metaphorParts.length > 0) {
      sections.push({
        id: 'cover-concept',
        title: 'Visual Metaphor & Subject',
        text: ensurePeriod(metaphorParts.join('. ')),
      });
    }

    // Cover Composition & Hierarchy
    const h = ca.hierarchy;
    const hierParts = [
      h.mainFocalPoint ? `main focal point at ${h.mainFocalPoint}` : '',
      h.secondaryFocalPoint ? `secondary focal element at ${h.secondaryFocalPoint}` : '',
      h.subjectPlacement ? `subject placed ${h.subjectPlacement}` : '',
      h.negativeSpaceAllocation ? `with ${h.negativeSpaceAllocation} reserved as clean negative space` : '',
      h.thumbnailReadability ? `engineered for instant readability at small streaming thumbnail sizes (${h.thumbnailReadability})` : '',
      !isConcise && h.readingOrder ? `visual reading order: ${h.readingOrder}` : '',
      !isConcise && h.safeTextZones ? `safe margins & text zones: ${h.safeTextZones}` : '',
      isDetailed && h.edgeMarginsAndBleed ? `bleed & margins: ${h.edgeMarginsAndBleed}` : '',
      clean(h.visualHierarchyNotes),
    ]
      .map(clean)
      .filter(Boolean);

    if (hierParts.length > 0) {
      sections.push({
        id: 'cover-hierarchy',
        title: 'Cover Hierarchy & Readability',
        text: ensurePeriod(sentenceCase(hierParts.join(', '))),
      });
    }

    // Cover Typography & Exact Text Rule
    const t = ca.typography;
    const textEntries = [
      clean(t.artistName) ? `artist name "${clean(t.artistName)}"` : '',
      clean(t.releaseTitle) ? `release title "${clean(t.releaseTitle)}"` : '',
      clean(t.subtitle) ? `subtitle "${clean(t.subtitle)}"` : '',
      clean(t.trackTitle) ? `track title "${clean(t.trackTitle)}"` : '',
      clean(t.volumeOrEdition) ? `edition "${clean(t.volumeOrEdition)}"` : '',
      clean(t.additionalText) ? `"${clean(t.additionalText)}"` : '',
      clean(t.customText) ? `"${clean(t.customText)}"` : '',
      t.explicitLabel ? 'parental advisory label' : '',
    ].filter(Boolean);

    const typoStyle = resolveOption(t.style, t.customStyle);
    const typoPlacement = resolveOption(t.placement, t.customPlacement) || clean(h.titlePlacement);

    if (t.exactTextRenderingRequired && textEntries.length > 0) {
      const renderParts = [
        `Render exact legible typography featuring ${joinList(textEntries)}`,
        typoStyle ? `in ${typoStyle} lettering` : '',
        clean(t.treatment) ? `with a ${clean(t.treatment)} finish` : '',
        typoPlacement ? `positioned cleanly at the ${typoPlacement}` : '',
      ].filter(Boolean);
      sections.push({
        id: 'typography',
        title: 'Typography Specification',
        text: ensurePeriod(renderParts.join(' ')),
      });
    } else if (!t.exactTextRenderingRequired && (textEntries.length > 0 || typoStyle || typoPlacement || clean(h.negativeSpaceAllocation))) {
      const zoneParts = [
        typoPlacement
          ? `Leave clean uncluttered negative space at the ${typoPlacement} reserved for later external typography layout`
          : 'Reserve clean uncluttered negative space within safe margins for external typography layout',
        typoStyle ? `harmonizing with future ${typoStyle} graphic design` : '',
        'do not render garbled, simulated, or distorted text inside the artwork',
      ].filter(Boolean);
      sections.push({
        id: 'typography-space',
        title: 'Typography Safe Space',
        text: ensurePeriod(zoneParts.join('; ')),
      });
    }
  }

  // 5. Camera, Framing & Optics
  const cam = data.camera;
  const camParts: string[] = [];
  const shot = resolveOption(cam.shotType, cam.customShotDescription);
  const angle = resolveOption(cam.cameraAngle, cam.customAngleDescription);
  if (data.workspace !== 'portrait' && shot) camParts.push(shot);
  if (angle) camParts.push(`captured from a ${angle}`);
  if (cam.compositions.length > 0) {
    camParts.push(`composed with ${joinList(cam.compositions)}`);
  }
  if (clean(cam.focalPoint)) camParts.push(`anchoring visual attention on the ${clean(cam.focalPoint)}`);

  const lensBits = [
    clean(cam.focalLength) ? `${clean(cam.focalLength)} lens` : '',
    resolveOption(cam.lensCharacter, cam.customLensDescription),
    clean(cam.aperture) ? `at ${clean(cam.aperture)}` : '',
  ].filter(Boolean);
  if (lensBits.length > 0) {
    const joined = lensBits.join(' ');
    camParts.push(`photographed with ${indefiniteArticle(joined)} ${joined}`);
  }

  if (clean(cam.depthOfField)) camParts.push(`${clean(cam.depthOfField)} depth of field`);
  if (clean(cam.focusBehavior)) camParts.push(`with ${clean(cam.focusBehavior)}`);

  if (!isConcise) {
    if (clean(cam.perspectiveType)) camParts.push(clean(cam.perspectiveType));
    if (clean(cam.cameraMovementImpression)) {
      camParts.push(`conveying a ${clean(cam.cameraMovementImpression)}`);
    }
  }
  if (isTechnical) {
    if (clean(cam.cameraToSubjectDistance)) {
      camParts.push(`camera-to-subject distance: ${clean(cam.cameraToSubjectDistance)}`);
    }
    if (clean(cam.cameraHeight)) camParts.push(`camera height: ${clean(cam.cameraHeight)}`);
    if (clean(cam.subjectToBackgroundDistance)) {
      camParts.push(`subject-to-background separation: ${clean(cam.subjectToBackgroundDistance)}`);
    }
    if (clean(cam.compositionNotes)) camParts.push(clean(cam.compositionNotes));
  }

  if (camParts.length > 0) {
    sections.push({
      id: 'camera',
      title: 'Camera & Composition',
      text: ensurePeriod(sentenceCase(camParts.join(', '))),
    });
  }

  // 6. Lighting & Atmosphere
  const l = data.lighting;
  const lightParts: string[] = [];
  const lightingPreset = CLASSIC_LIGHTING_SETUPS.find((p) => p.id === l.presetId);
  if (lightingPreset && isConcise) {
    lightParts.push(`Illuminated with ${lightingPreset.name.toLowerCase()}`);
  } else {
    if (l.qualities.length > 0 || l.directions.length > 0) {
      lightParts.push(
        `Lit with ${joinList([...l.qualities, ...l.directions])}`
      );
    } else if (lightingPreset) {
      lightParts.push(`Illuminated using ${lightingPreset.name.toLowerCase()}`);
    }
  }

  if (!isConcise) {
    const keyFillRim: string[] = [];
    if (l.key.present) {
      keyFillRim.push(
        `key light ${[l.key.direction, l.key.hardness, l.key.colorTemperature, isTechnical ? `${l.key.intensity}% intensity` : '']
          .filter(Boolean)
          .join(', ')}`
      );
    }
    if (l.fill.present) {
      keyFillRim.push(
        `fill light ${[l.fill.direction, l.fill.softness, isTechnical ? `${l.fill.intensity}% intensity` : '']
          .filter(Boolean)
          .join(', ')}`
      );
    }
    if (l.rim.present) {
      keyFillRim.push(
        `rim separation ${[l.rim.position, l.rim.color, l.rim.edgeDefinition].filter(Boolean).join(', ')}`
      );
    }
    if (l.backgroundLight.present) {
      keyFillRim.push(
        `background illumination (${[l.backgroundLight.style, l.backgroundLight.color].filter(Boolean).join(', ')})`
      );
    }
    if (keyFillRim.length > 0 && isDetailed) {
      lightParts.push(keyFillRim.join('; '));
    }

    if (l.practicalLights.length > 0) {
      lightParts.push(
        `motivated by practical ${joinList(l.practicalLights)}${
          clean(l.practicalNotes) ? ` (${clean(l.practicalNotes)})` : ''
        }`
      );
    }
    const ratio = l.ratio === 'Custom' ? clean(l.customRatio) : clean(l.ratio);
    if (ratio) lightParts.push(`at a ${ratio} lighting ratio`);
    if (clean(l.shadowDensity)) lightParts.push(`with ${clean(l.shadowDensity)}`);

    const temp =
      l.colorTemperature === 'custom'
        ? `${l.customKelvin}K color balance`
        : clean(l.colorTemperature);
    if (temp) lightParts.push(`carrying ${temp}`);

    if (l.modifiers.length > 0 && isDetailed) {
      lightParts.push(`shaped via ${joinList(l.modifiers)}`);
    }
  }

  if (l.atmosphericEffects.length > 0) {
    const intensity = clean(l.atmosphericIntensity);
    lightParts.push(
      `enriched by ${intensity ? `${intensity} ` : ''}${joinList(l.atmosphericEffects)}`
    );
  }
  if (clean(l.lightingNotes) && !isConcise) {
    lightParts.push(clean(l.lightingNotes));
  }

  if (lightParts.length > 0) {
    sections.push({
      id: 'lighting',
      title: 'Lighting & Atmosphere',
      text: ensurePeriod(sentenceCase(lightParts.join(', '))),
    });
  }

  // 7. Film Characteristics & Cinematic Atmosphere
  if (data.workspace === 'cinematic') {
    const cinExtras = [
      ...data.cinematic.atmosphereDescriptors,
      ...data.cinematic.filmCharacteristics,
    ].filter(Boolean);
    if (cinExtras.length > 0) {
      sections.push({
        id: 'cinematic-texture',
        title: 'Cinematic Texture & Film Craft',
        text: ensurePeriod(`Featuring ${joinList(cinExtras)}`),
      });
    }
  }

  // 8. Art Direction, Color Palette & Medium
  const ad = data.artDirection;
  const artParts: string[] = [];
  const moods = [...ad.moods.filter((m) => m !== 'other'), clean(ad.customMood)].filter(Boolean);
  if (moods.length > 0) artParts.push(`Overall mood is ${joinList(moods)}`);

  const paletteName = resolveOption(ad.palettePreset);
  const swatchColors = [
    ad.dominantColor ? `dominant ${ad.dominantColor}` : '',
    ad.secondaryColor ? `secondary ${ad.secondaryColor}` : '',
    ad.accentColor ? `accent ${ad.accentColor}` : '',
    ad.backgroundColor ? `background ${ad.backgroundColor}` : '',
  ].filter(Boolean);

  if (paletteName) artParts.push(`using a ${paletteName} color palette`);
  if (swatchColors.length > 0 && !isConcise) artParts.push(`built around ${swatchColors.join(', ')}`);

  const tonalAttrs = [
    clean(ad.warmCoolBalance),
    clean(ad.saturation),
    clean(ad.contrast),
    clean(ad.colorSeparation),
    clean(ad.monochromeTreatment),
  ].filter(Boolean);
  if (tonalAttrs.length > 0) artParts.push(`with ${joinList(tonalAttrs)}`);

  const medium = resolveOption(ad.visualMedium, ad.customMedium);
  if (medium) artParts.push(`rendered in ${medium}`);
  if (ad.textures.length > 0) artParts.push(`displaying ${joinList(ad.textures)} surface texture`);
  if (clean(ad.visualReferencesDescription) && !isConcise) {
    artParts.push(clean(ad.visualReferencesDescription));
  }

  if (artParts.length > 0) {
    sections.push({
      id: 'art-direction',
      title: 'Art Direction & Color',
      text: ensurePeriod(sentenceCase(artParts.join(', '))),
    });
  }

  // 9. Identity Continuity & Editing Preservation Locks
  const lockItems: string[] = [];
  if (data.workspace === 'portrait' && data.portrait.preserveIdentity) {
    const pc = data.portrait.preserveControls;
    const specificPortraitLocks = [
      pc.face ? 'exact facial identity' : '',
      pc.complexion ? 'skin complexion and undertones' : '',
      pc.hair ? 'hair structure and color' : '',
      pc.eyes ? 'eye color and gaze structure' : '',
      pc.tattoos ? 'tattoos and exact placement' : '',
      pc.bodyProportions ? 'natural body proportions' : '',
      pc.distinctiveMarks ? 'scars, freckles, and distinctive marks' : '',
      pc.accessories ? 'existing accessories' : '',
      pc.clothing ? 'current clothing' : '',
      pc.background ? 'original background' : '',
    ].filter(Boolean);
    if (specificPortraitLocks.length > 0) {
      lockItems.push(...specificPortraitLocks);
    } else {
      lockItems.push('recognizable facial identity and natural likeness');
    }
  }

  if (data.editing.enabled) {
    const el = data.editing.preservationLocks;
    const editLockLabels = [
      el.facialIdentity ? 'facial identity' : '',
      el.recognizableFeatures ? 'recognizable facial features' : '',
      el.complexionAndUndertones ? 'skin complexion and undertones' : '',
      el.hairDetails ? 'hair details' : '',
      el.eyeColor ? 'eye color' : '',
      el.tattoosPlacement ? 'tattoo placement' : '',
      el.bodyProportions ? 'body proportions' : '',
      el.existingAccessories ? 'existing accessories' : '',
      el.clothingUnlessChanged ? 'clothing unless explicitly altered' : '',
      el.backgroundUnlessChanged ? 'background unless explicitly altered' : '',
      el.imageFraming ? 'original framing' : '',
      el.allUnrequestedDetails ? 'all unrequested scene details' : '',
    ].filter(Boolean);
    for (const label of editLockLabels) {
      if (!lockItems.includes(label)) lockItems.push(label);
    }
  }

  const unchangedExtras = [
    clean(data.editing.whatMustRemainUnchanged),
    clean(data.editing.consistentDetailsNote),
  ].filter(Boolean);

  if (lockItems.length > 0 || unchangedExtras.length > 0) {
    const lockSentenceParts: string[] = [];
    if (lockItems.length > 0) {
      lockSentenceParts.push(`Strictly preserve ${joinList(lockItems)}`);
    }
    if (unchangedExtras.length > 0) {
      lockSentenceParts.push(`keep unchanged: ${unchangedExtras.join('; ')}`);
    }
    sections.push({
      id: 'preservation',
      title: 'Identity & Continuity Locks',
      text: ensurePeriod(lockSentenceParts.join(', ')),
    });
  }

  // 10. Numbered Reference Image Attributions
  if (data.referenceAttachments.length > 0) {
    const refStatements: string[] = [];
    data.referenceAttachments.forEach((att, idx) => {
      const asset = references.find((r) => r.id === att.referenceId);
      const purposeMeta = REFERENCE_PURPOSES.find((p) => p.value === att.purpose);
      const titleTag = asset ? ` ("${asset.title}")` : '';
      const role = purposeMeta ? purposeMeta.phrase : 'provides visual reference';
      const note = clean(att.customNotes) ? ` — ${clean(att.customNotes)}` : '';
      refStatements.push(`Reference ${idx + 1}${titleTag} ${role}${note}`);
    });
    if (refStatements.length > 0) {
      sections.push({
        id: 'references',
        title: 'Reference Attribution',
        text: ensurePeriod(refStatements.join('; ')),
      });
    }
  }

  // 11. Format & Aspect Ratio
  const coverRatio =
    data.workspace === 'cover-art'
      ? data.coverArt.aspectRatio === 'custom'
        ? clean(data.coverArt.customAspectRatio)
        : clean(data.coverArt.aspectRatio)
      : '';
  const camRatio =
    data.camera.aspectRatio === 'custom'
      ? clean(data.camera.customAspectRatio)
      : clean(data.camera.aspectRatio);
  const ratio = coverRatio || camRatio;
  const dims = data.workspace === 'cover-art' ? clean(data.coverArt.outputDimensions) : '';

  if (ratio || dims) {
    const ratioMeta = COVER_ASPECT_RATIOS.find((r) => r.value === ratio);
    const fmtParts = [
      ratio ? `Aspect ratio ${ratio}` : '',
      dims ? `target output ${dims}` : '',
      ratioMeta && data.workspace === 'cover-art' && isTechnical ? ratioMeta.useCase : '',
    ].filter(Boolean);
    sections.push({
      id: 'format',
      title: 'Frame Format',
      text: ensurePeriod(fmtParts.join(', ')),
    });
  }

  // Assemble prompt text tailored by Output Profile
  let promptText = sections.map((s) => s.text).join(' ');

  if (profile === 'openai' && promptText) {
    promptText = `${promptText} Render with cohesive physical lighting, authentic surface materials, and natural photographic optics.`;
  } else if (profile === 'nano-banana' && promptText) {
    promptText = sections.map((s) => `${s.title}: ${s.text}`).join('\n');
  } else if (profile === 'custom') {
    const prefix = clean(customProfilePrefix);
    const suffix = clean(customProfileSuffix);
    promptText = [prefix, promptText, suffix].filter(Boolean).join(' ');
  }

  // 12. Separate Negative Instructions
  const negParts: string[] = [];
  if (clean(data.outputSettings.negativeInstructions)) {
    negParts.push(clean(data.outputSettings.negativeInstructions));
  }
  if (data.concept.enabled && clean(data.concept.imageryToAvoid)) {
    negParts.push(`Avoid: ${clean(data.concept.imageryToAvoid)}`);
  }
  const negativeText = negParts.join('. ');

  const effectivePrompt =
    data.outputSettings.manualOverrideText !== null
      ? data.outputSettings.manualOverrideText
      : promptText;

  const completeText = negativeText
    ? `${effectivePrompt}\n\nNegative instructions:\n${negativeText}`
    : effectivePrompt;

  const words = effectivePrompt.trim() ? effectivePrompt.trim().split(/\s+/).length : 0;

  return {
    sections,
    promptText,
    negativeText,
    completeText,
    wordCount: words,
    charCount: effectivePrompt.length,
  };
}

export interface VersionDiffLine {
  type: 'same' | 'added' | 'removed';
  text: string;
}

export interface VersionComparisonResult {
  changedSettings: { area: string; from: string; to: string }[];
  promptDiff: VersionDiffLine[];
}

export function comparePromptVersions(
  vA: PromptVersion,
  vB: PromptVersion
): VersionComparisonResult {
  const changedSettings: { area: string; from: string; to: string }[] = [];

  const checks: [string, (s: ProjectDataSnapshot) => string][] = [
    ['Workspace', (s) => s.workspace],
    ['Shot Type', (s) => s.camera.shotType || 'No preference'],
    ['Camera Angle', (s) => s.camera.cameraAngle || 'No preference'],
    ['Focal Length', (s) => s.camera.focalLength || 'No preference'],
    ['Aperture', (s) => s.camera.aperture || 'No preference'],
    ['Depth of Field', (s) => s.camera.depthOfField || 'No preference'],
    ['Aspect Ratio', (s) => s.camera.aspectRatio || s.coverArt.aspectRatio || 'Default'],
    ['Lighting Preset', (s) => s.lighting.presetId || 'Custom/None'],
    ['Lighting Ratio', (s) => s.lighting.ratio || 'No preference'],
    ['Shadow Density', (s) => s.lighting.shadowDensity || 'No preference'],
    ['Visual Medium', (s) => s.artDirection.visualMedium || 'No preference'],
    ['Color Palette', (s) => s.artDirection.palettePreset || 'No preference'],
    ['Moods', (s) => s.artDirection.moods.join(', ') || 'None'],
    ['Detail Level', (s) => s.outputSettings.detailLevel],
    ['Output Profile', (s) => s.outputSettings.profile],
    ['Preserve Identity', (s) => (s.portrait.preserveIdentity ? 'On' : 'Off')],
    ['Editing Mode', (s) => (s.editing.enabled ? 'On' : 'Off')],
  ];

  for (const [area, getter] of checks) {
    const aVal = getter(vA.snapshot);
    const bVal = getter(vB.snapshot);
    if (aVal !== bVal) {
      changedSettings.push({ area, from: aVal, to: bVal });
    }
  }

  // Sentence-level diff of rendered prompts
  const splitSentences = (txt: string) =>
    txt
      .split(/(?<=[.!?])\s+|\n+/)
      .map((s) => s.trim())
      .filter(Boolean);

  const aSentences = splitSentences(vA.renderedPrompt);
  const bSentences = splitSentences(vB.renderedPrompt);
  const bSet = new Set(bSentences);
  const aSet = new Set(aSentences);

  const promptDiff: VersionDiffLine[] = [];
  for (const line of aSentences) {
    if (bSet.has(line)) {
      promptDiff.push({ type: 'same', text: line });
    } else {
      promptDiff.push({ type: 'removed', text: line });
    }
  }
  for (const line of bSentences) {
    if (!aSet.has(line)) {
      promptDiff.push({ type: 'added', text: line });
    }
  }

  return { changedSettings, promptDiff };
}
