import type {
  ArtDirectionSettings,
  CameraSettings,
  CinematicSceneSettings,
  ConceptBrief,
  CoverArtSettings,
  EditingSettings,
  LightingSettings,
  NavSectionId,
  OutputSettings,
  PortraitSettings,
  Project,
  ProjectDataSnapshot,
  UserPreferences,
  WorkspaceType,
} from '../types/lightbox';

export interface NavItemMeta {
  id: NavSectionId;
  label: string;
  group: 'main' | 'studios' | 'libraries' | 'system';
  description: string;
}

export const NAV_ITEMS: NavItemMeta[] = [
  {
    id: 'dashboard',
    label: 'Home / Dashboard',
    group: 'main',
    description: 'Create projects, open recent sessions, and browse workspace templates.',
  },
  {
    id: 'portrait',
    label: 'Portrait Studio',
    group: 'studios',
    description: 'People, fashion, character likeness, wardrobe, and controlled image editing.',
  },
  {
    id: 'cinematic',
    label: 'Cinematic Scene Studio',
    group: 'studios',
    description: 'Visual storytelling, spatial blocking, locations, weather, and film style.',
  },
  {
    id: 'cover-art',
    label: 'Cover Art Studio',
    group: 'studios',
    description: 'Single, EP, and album artwork, metaphor builder, hierarchy, and typography.',
  },
  {
    id: 'art-direction',
    label: 'Art Direction',
    group: 'studios',
    description: 'Shared mood, color palette, rendering medium, texture, and visual finish.',
  },
  {
    id: 'characters',
    label: 'Character Library',
    group: 'libraries',
    description: 'Reusable character profiles with continuity locks and reference images.',
  },
  {
    id: 'references',
    label: 'Reference Library',
    group: 'libraries',
    description: 'Organize device images and assign specific roles (identity, clothing, lighting).',
  },
  {
    id: 'presets',
    label: 'Presets',
    group: 'libraries',
    description: 'Starter and custom studio setups for Portrait, Cinematic, and Cover Art.',
  },
  {
    id: 'guide',
    label: 'Photography & Cinematography Guide',
    group: 'libraries',
    description: 'Offline searchable reference explaining lenses, light, blocking, and design.',
  },
  {
    id: 'history',
    label: 'Prompt History',
    group: 'system',
    description: 'Browse, copy, or revisit locally recorded prompt snapshots.',
  },
  {
    id: 'settings',
    label: 'Settings',
    group: 'system',
    description: 'Complexity mode, theme, PWA offline status, and full-library backup/restore.',
  },
];

export const DEFAULT_PREFERENCES: UserPreferences = {
  complexityMode: 'beginner',
  defaultDetailLevel: 'standard',
  defaultProfile: 'neutral',
  theme: 'amoled',
  accent: 'old-gold',
  previewPanelOpen: true,
};

export function createDefaultConceptBrief(): ConceptBrief {
  return {
    enabled: false,
    songOrConceptTitle: '',
    artistOrCreator: '',
    genre: '',
    mood: '',
    emotionalTone: '',
    intendedAudience: '',
    storyPremise: '',
    mainSubject: '',
    setting: '',
    importantObjectsOrSymbols: '',
    memorablePhrases: '',
    visualIdeasImagined: '',
    imageryToAvoid: '',
    destination: '',
    isMusicConcept: false,
    musicalGenre: '',
    instrumentation: '',
    energyLevel: '',
    emotionalArc: '',
    narratorPerspective: '',
    recurringLyricalImagery: '',
    centralTheme: '',
    referenceLyricsOrNotes: '',
    visualConcept: '',
    approaches: [],
    activeApproachId: null,
  };
}

export function createDefaultCameraSettings(): CameraSettings {
  return {
    shotType: '',
    customShotDescription: '',
    cameraAngle: '',
    customAngleDescription: '',
    compositions: [],
    focalPoint: '',
    compositionNotes: '',
    focalLength: '',
    lensCharacter: '',
    customLensDescription: '',
    aperture: '',
    depthOfField: '',
    focusBehavior: '',
    cameraToSubjectDistance: '',
    cameraHeight: '',
    subjectToBackgroundDistance: '',
    perspectiveType: '',
    cameraMovementImpression: '',
    aspectRatio: '',
    customAspectRatio: '',
  };
}

export function createDefaultLightingSettings(): LightingSettings {
  return {
    presetId: '',
    qualities: [],
    directions: [],
    key: {
      present: false,
      direction: '',
      intensity: 80,
      hardness: '',
      colorTemperature: '',
    },
    fill: {
      present: false,
      direction: '',
      intensity: 35,
      softness: '',
      colorTemperature: '',
    },
    rim: {
      present: false,
      position: '',
      intensity: 55,
      color: '',
      edgeDefinition: '',
    },
    backgroundLight: {
      present: false,
      intensity: 40,
      color: '',
      style: '',
    },
    practicalLights: [],
    practicalNotes: '',
    ratio: '',
    customRatio: '',
    shadowDensity: '',
    colorTemperature: '',
    customKelvin: 5500,
    modifiers: [],
    atmosphericEffects: [],
    atmosphericIntensity: '',
    lightingNotes: '',
  };
}

export function createDefaultArtDirection(): ArtDirectionSettings {
  return {
    moods: [],
    customMood: '',
    dominantColor: '',
    secondaryColor: '',
    accentColor: '',
    backgroundColor: '',
    warmCoolBalance: '',
    saturation: '',
    contrast: '',
    colorSeparation: '',
    monochromeTreatment: '',
    palettePreset: '',
    visualMedium: '',
    customMedium: '',
    textures: [],
    visualReferencesDescription: '',
  };
}

export function createDefaultPortraitSettings(): PortraitSettings {
  return {
    subjectName: '',
    subjectDescription: '',
    ageRange: '',
    facialCharacteristics: '',
    hairColor: '',
    hairTexture: '',
    hairLength: '',
    eyeColor: '',
    skinToneAndUndertones: '',
    distinctiveFeatures: '',
    tattoos: '',
    scarsOrMarks: '',
    otherIdentityDetails: '',
    preserveIdentity: false,
    preserveControls: {
      face: false,
      complexion: false,
      hair: false,
      eyes: false,
      tattoos: false,
      bodyProportions: false,
      distinctiveMarks: false,
      accessories: false,
      clothing: false,
      background: false,
    },
    wardrobeStyle: '',
    customWardrobeStyle: '',
    garments: {
      top: '',
      bottom: '',
      dressOrGown: '',
      jacketOrCoat: '',
      footwear: '',
      accessories: '',
      fabric: '',
      texture: '',
      fit: '',
      color: '',
      pattern: '',
    },
    outfitReferenceNotes: '',
    pose: '',
    posture: '',
    customPoseDescription: '',
    expression: '',
    customExpression: '',
    portraitStyle: '',
  };
}

export function createDefaultCinematicSettings(): CinematicSceneSettings {
  return {
    stylePresetId: '',
    sceneTitle: '',
    narrativePurpose: '',
    whatIsHappening: '',
    happenedBefore: '',
    aboutToHappen: '',
    viewerEmotion: '',
    primarySubject: '',
    secondarySubjects: '',
    mainAction: '',
    importantObjects: '',
    environmentalDetails: '',
    visualSymbolism: '',
    sceneNotes: '',
    locationCategory: '',
    locationExample: '',
    customLocation: '',
    timeOfDay: '',
    weather: '',
    customWeather: '',
    seasonAndConditions: '',
    blocking: {
      foregroundElements: [],
      foregroundNotes: '',
      midgroundPrimary: '',
      midgroundSecondary: '',
      midgroundAction: '',
      midgroundObjects: '',
      backgroundArchitecture: '',
      backgroundLandscape: '',
      backgroundLighting: '',
      backgroundDetails: '',
      distantFigures: '',
      atmosphericElements: '',
      characterCount: '',
      framePosition: '',
      distanceBetweenSubjects: '',
      relativeScale: '',
      bodyOrientation: '',
      gazeDirection: '',
      subjectInteraction: '',
      subjectToCameraRelation: '',
      manualBlockingNotes: '',
    },
    cinematicShotLanguage: '',
    atmosphereDescriptors: [],
    filmCharacteristics: [],
  };
}

export function createDefaultCoverArtSettings(): CoverArtSettings {
  return {
    artworkPurpose: '',
    customPurpose: '',
    aspectRatio: '1:1',
    customAspectRatio: '',
    outputDimensions: '',
    conceptApproach: '',
    visualStyle: '',
    customVisualStyle: '',
    metaphor: {
      centralMetaphor: '',
      mainSymbolicObject: '',
      secondarySymbols: [],
      newSymbolInput: '',
      visualContrast: '',
      environmentalSymbolism: '',
      hiddenDetails: '',
      recurringMotifs: '',
      emotionalMessage: '',
      immediatelyNoticeable: '',
      discoverLater: '',
    },
    hierarchy: {
      mainFocalPoint: '',
      secondaryFocalPoint: '',
      subjectPlacement: '',
      titlePlacement: '',
      artistNamePlacement: '',
      negativeSpaceAllocation: '',
      visualHierarchyNotes: '',
      readingOrder: '',
      thumbnailReadability: '',
      safeTextZones: '',
      edgeMarginsAndBleed: '',
    },
    typography: {
      style: '',
      customStyle: '',
      artistName: '',
      releaseTitle: '',
      subtitle: '',
      trackTitle: '',
      volumeOrEdition: '',
      additionalText: '',
      explicitLabel: false,
      customText: '',
      placement: '',
      customPlacement: '',
      treatment: '',
      exactTextRenderingRequired: false,
    },
  };
}

export function createDefaultEditingSettings(): EditingSettings {
  return {
    enabled: false,
    operations: [],
    customEditInstruction: '',
    whatShouldChange: '',
    whatMustRemainUnchanged: '',
    consistentDetailsNote: '',
    preservationLocks: {
      facialIdentity: false,
      recognizableFeatures: false,
      complexionAndUndertones: false,
      hairDetails: false,
      eyeColor: false,
      tattoosPlacement: false,
      bodyProportions: false,
      existingAccessories: false,
      clothingUnlessChanged: false,
      backgroundUnlessChanged: false,
      imageFraming: false,
      allUnrequestedDetails: false,
    },
  };
}

export function createDefaultOutputSettings(
  prefs: UserPreferences = DEFAULT_PREFERENCES
): OutputSettings {
  return {
    detailLevel: prefs.defaultDetailLevel,
    profile: prefs.defaultProfile,
    customProfilePrefix: '',
    customProfileSuffix: '',
    negativeInstructions: '',
    manualOverrideText: null,
    ignoredConflictIds: [],
  };
}

export function createDefaultSnapshot(
  workspace: WorkspaceType = 'portrait',
  prefs: UserPreferences = DEFAULT_PREFERENCES
): ProjectDataSnapshot {
  return {
    workspace,
    concept: createDefaultConceptBrief(),
    portrait: createDefaultPortraitSettings(),
    cinematic: createDefaultCinematicSettings(),
    coverArt: createDefaultCoverArtSettings(),
    camera: createDefaultCameraSettings(),
    lighting: createDefaultLightingSettings(),
    artDirection: createDefaultArtDirection(),
    editing: createDefaultEditingSettings(),
    characterAttachments: [],
    referenceAttachments: [],
    outputSettings: createDefaultOutputSettings(prefs),
  };
}

export function createNewProject(
  name: string,
  workspace: WorkspaceType,
  prefs: UserPreferences = DEFAULT_PREFERENCES,
  conceptInit?: Partial<ConceptBrief>
): Project {
  const now = Date.now();
  const data = createDefaultSnapshot(workspace, prefs);
  if (conceptInit) {
    data.concept = { ...data.concept, ...conceptInit, enabled: true };
  }
  return {
    id: `proj-${now}-${Math.random().toString(36).slice(2, 7)}`,
    name: name.trim() || 'Untitled Project',
    workspace,
    tags: [],
    archived: false,
    createdAt: now,
    updatedAt: now,
    data,
    versions: [],
  };
}
